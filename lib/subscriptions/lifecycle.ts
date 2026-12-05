import { and, eq } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import { shopOrders, shopPlans, shopSubscriptions } from "../../db/schema";
import { enqueueJob } from "../queue/internal-queue";
import { isPgUniqueViolation } from "../db/pg-errors";
import { OrderEngineError } from "../store/order-errors";

export const SUBSCRIPTION_EXPIRY_JOB = "subscription_expiry_reminder";

export async function createSubscriptionForOrderItem(input: {
  userId: string;
  productId: string;
  planId?: string;
  sourceOrderItemId: string;
  startedAt?: Date;
}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const started = input.startedAt ?? new Date();
  let durationDays = 30;
  if (input.planId) {
    const plan = await db
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, input.planId))
      .limit(1);
    if (plan[0]?.durationDays) durationDays = plan[0].durationDays;
  }
  const ends = new Date(started.getTime() + durationDays * 86400000);
  try {
    const [sub] = await db
      .insert(shopSubscriptions)
      .values({
        userId: input.userId,
        productId: input.productId,
        planId: input.planId,
        sourceOrderItemId: input.sourceOrderItemId,
        startedAt: started,
        currentPeriodStart: started,
        endsAt: ends,
        status: "active",
      })
      .returning();
    const remindAt = new Date(ends.getTime() - 3 * 86400000);
    if (remindAt > new Date()) {
      await enqueueJob(SUBSCRIPTION_EXPIRY_JOB, { subscriptionId: sub.id }, remindAt);
    }
    return sub;
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      const rows = await db
        .select()
        .from(shopSubscriptions)
        .where(eq(shopSubscriptions.sourceOrderItemId, input.sourceOrderItemId))
        .limit(1);
      return rows[0] ?? null;
    }
    throw e;
  }
}

/** فقط بعد از پرداخت تأییدشده — ارتقا با قیمت کامل پلن مقصد (بدون proration؛ نیازمند تصمیم) */
export async function upgradeSubscriptionPlanAfterPayment(input: {
  subscriptionId: string;
  targetPlanId: string;
  paidOrderId: string;
  userId: string;
}) {
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(
      and(
        eq(shopOrders.id, input.paidOrderId),
        eq(shopOrders.userId, input.userId)
      )
    )
    .limit(1);
  const order = orderRows[0];
  if (
    !order ||
    (order.status !== "paid" &&
      order.status !== "fulfillment" &&
      order.status !== "completed")
  ) {
    throw new OrderEngineError("invalid_order_state", "upgrade requires paid order", 409);
  }
  const subs = await db
    .select()
    .from(shopSubscriptions)
    .where(
      and(
        eq(shopSubscriptions.id, input.subscriptionId),
        eq(shopSubscriptions.userId, input.userId)
      )
    )
    .limit(1);
  if (!subs[0]) {
    throw new OrderEngineError("not_found", "subscription not found", 404);
  }
  const plan = await db
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.id, input.targetPlanId))
    .limit(1);
  if (!plan[0]) {
    throw new OrderEngineError("invalid_plan", "plan not found", 400);
  }
  if (plan[0].productId !== subs[0].productId) {
    throw new OrderEngineError("invalid_plan", "target plan wrong product", 400);
  }
  const [updated] = await db
    .update(shopSubscriptions)
    .set({ planId: input.targetPlanId })
    .where(eq(shopSubscriptions.id, input.subscriptionId))
    .returning();
  return { subscription: updated, chargeAmount: plan[0].priceAmount };
}

export async function previewRenewSubscriptionInTx(
  tx: PortraitDbTx,
  subscriptionId: string
): Promise<{ billingPeriodStart: Date; billingPeriodEnd: Date }> {
  const rows = await tx
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  const sub = rows[0];
  if (!sub) throw new Error("not found");
  let durationDays = 30;
  if (sub.planId) {
    const plan = await tx
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, sub.planId))
      .limit(1);
    if (plan[0]?.durationDays) durationDays = plan[0].durationDays;
  }
  const now = new Date();
  const earlyRenew = sub.status === "active" && sub.endsAt > now;
  const periodStart = earlyRenew ? sub.endsAt : now;
  const base = earlyRenew ? sub.endsAt : now;
  const ends = new Date(base.getTime() + durationDays * 86400000);
  return { billingPeriodStart: periodStart, billingPeriodEnd: ends };
}

export async function renewSubscriptionInTx(tx: PortraitDbTx, subscriptionId: string) {
  const rows = await tx
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  const sub = rows[0];
  if (!sub) throw new Error("not found");
  let durationDays = 30;
  if (sub.planId) {
    const plan = await tx
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, sub.planId))
      .limit(1);
    if (plan[0]?.durationDays) durationDays = plan[0].durationDays;
  }
  const now = new Date();
  const earlyRenew = sub.status === "active" && sub.endsAt > now;
  const periodStart = earlyRenew ? sub.endsAt : now;
  const base = earlyRenew ? sub.endsAt : now;
  const ends = new Date(base.getTime() + durationDays * 86400000);
  const [updated] = await tx
    .update(shopSubscriptions)
    .set({
      startedAt: sub.status === "active" ? sub.startedAt : now,
      currentPeriodStart: periodStart,
      endsAt: ends,
      status: "active",
    })
    .where(eq(shopSubscriptions.id, subscriptionId))
    .returning();
  return { subscription: updated, billingPeriodStart: periodStart, billingPeriodEnd: ends };
}

export async function upgradeSubscriptionPlanInTx(
  tx: PortraitDbTx,
  input: { subscriptionId: string; targetPlanId: string; userId: string }
) {
  const subs = await tx
    .select()
    .from(shopSubscriptions)
    .where(
      and(
        eq(shopSubscriptions.id, input.subscriptionId),
        eq(shopSubscriptions.userId, input.userId)
      )
    )
    .limit(1);
  if (!subs[0]) {
    throw new OrderEngineError("not_found", "subscription not found", 404);
  }
  const plan = await tx
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.id, input.targetPlanId))
    .limit(1);
  if (!plan[0]) {
    throw new OrderEngineError("invalid_plan", "plan not found", 400);
  }
  if (plan[0].productId !== subs[0].productId) {
    throw new OrderEngineError("invalid_plan", "target plan wrong product", 400);
  }
  const [updated] = await tx
    .update(shopSubscriptions)
    .set({ planId: input.targetPlanId })
    .where(eq(shopSubscriptions.id, input.subscriptionId))
    .returning();
  return updated;
}

export async function renewSubscriptionAfterPayment(subscriptionId: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  return db.transaction(async (tx) => {
    const out = await renewSubscriptionInTx(tx, subscriptionId);
    return out.subscription;
  });
}