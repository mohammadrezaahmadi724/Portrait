import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopPlans, shopSubscriptions } from "../../db/schema";
import { enqueueJob } from "../queue/internal-queue";

export const SUBSCRIPTION_EXPIRY_JOB = "subscription_expiry_reminder";

export async function createSubscription(input: {
  userId: string;
  productId: string;
  planId?: string;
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
  const [sub] = await db
    .insert(shopSubscriptions)
    .values({
      userId: input.userId,
      productId: input.productId,
      planId: input.planId,
      startedAt: started,
      endsAt: ends,
      status: "active",
    })
    .returning();
  const remindAt = new Date(ends.getTime() - 3 * 86400000);
  if (remindAt > new Date()) {
    await enqueueJob(SUBSCRIPTION_EXPIRY_JOB, { subscriptionId: sub.id }, remindAt);
  }
  return sub;
}

/** ارتقا: قیمت پلن مقصد — بدون proration (نیازمند تصمیم) */
export async function upgradeSubscriptionPlan(
  subscriptionId: string,
  targetPlanId: string
) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const plan = await db
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.id, targetPlanId))
    .limit(1);
  if (!plan[0]) throw new Error("plan not found");
  const [updated] = await db
    .update(shopSubscriptions)
    .set({ planId: targetPlanId })
    .where(eq(shopSubscriptions.id, subscriptionId))
    .returning();
  return { subscription: updated, chargeAmount: plan[0].priceAmount };
}

/** Only after confirmed payment (post_order_paid job) */
export async function renewSubscriptionAfterPayment(subscriptionId: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const rows = await db
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  const sub = rows[0];
  if (!sub) throw new Error("not found");
  let durationDays = 30;
  if (sub.planId) {
    const plan = await db
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, sub.planId))
      .limit(1);
    if (plan[0]?.durationDays) durationDays = plan[0].durationDays;
  }
  const now = new Date();
  const base = sub.endsAt > now && sub.status === "active" ? sub.endsAt : now;
  const ends = new Date(base.getTime() + durationDays * 86400000);
  const [updated] = await db
    .update(shopSubscriptions)
    .set({
      startedAt: sub.status === "active" ? sub.startedAt : now,
      endsAt: ends,
      status: "active",
    })
    .where(eq(shopSubscriptions.id, subscriptionId))
    .returning();
  return updated;
}