import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopPayments,
  shopPlans,
  shopSubscriptions,
} from "../../db/schema";
import { OrderEngineError } from "../store/order-errors";
import {
  computeUpgradeProration,
  computeUpgradeProrationSegments,
  prorationToSnapshot,
} from "./upgrade-proration";
import { buildUpgradeProrationSegments } from "./build-proration-segments";
import { subscriptionCurrentPeriodPaidAmount } from "./period-paid-amount";
import { isUpgradeProrationSnapshotStale } from "./upgrade-snapshot-age";

export async function refreshUpgradeProrationIfStale(orderId: string, paymentCreatedAt: Date) {
  const db = getDb();
  if (!db) return;
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order || order.status !== "pending_payment") return;
  const livePay = await db
    .select()
    .from(shopPayments)
    .where(and(eq(shopPayments.orderId, orderId), eq(shopPayments.status, "initiated")))
    .limit(1);
  if (livePay[0]?.authority) return;
  const meta = order.metadata as { upgradeProration?: { computedAt?: string } };
  const computedAt = meta.upgradeProration?.computedAt;
  if (!computedAt || !isUpgradeProrationSnapshotStale(computedAt, paymentCreatedAt)) return;
  const [item] = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId))
    .limit(1);
  if (!item) return;
  const cfg = item.configJson as { upgradeApplied?: boolean };
  await db
    .update(shopOrderItems)
    .set({
      configJson: { ...(item.configJson as object), upgradeApplied: false },
    })
    .where(eq(shopOrderItems.id, item.id));
  await applyUpgradeProrationToOrder(orderId);
}

export async function applyUpgradeProrationToOrder(orderId: string) {
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order) throw new OrderEngineError("not_found", "order not found", 404);
  const [item] = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId))
    .limit(1);
  if (!item) return;
  const cfg = item.configJson as {
    upgradeSubscriptionId?: string;
    targetPlanId?: string;
    upgradeApplied?: boolean;
  };
  if (!cfg.upgradeSubscriptionId || !cfg.targetPlanId || cfg.upgradeApplied) return;

  const [sub] = await db
    .select()
    .from(shopSubscriptions)
    .where(
      and(
        eq(shopSubscriptions.id, cfg.upgradeSubscriptionId),
        eq(shopSubscriptions.userId, order.userId!)
      )
    )
    .limit(1);
  if (!sub || sub.status !== "active") {
    throw new OrderEngineError("invalid", "subscription not active", 400);
  }
  const meta = order.metadata as { upgradeCompleted?: boolean };
  if (meta.upgradeCompleted) return;

  const paidAmount = await subscriptionCurrentPeriodPaidAmount(db, sub.id);
  if (paidAmount == null) {
    throw new OrderEngineError("invalid", "period payment unknown", 400);
  }
  const [plan] = await db
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.id, cfg.targetPlanId))
    .limit(1);
  if (!plan) throw new OrderEngineError("invalid_plan", "plan not found", 400);

  const periodStart = sub.currentPeriodStart ?? sub.startedAt;
  const now = new Date();
  const billingSegments = await buildUpgradeProrationSegments(db, sub);
  const pr =
    billingSegments.length > 1
      ? computeUpgradeProrationSegments(billingSegments, plan.priceAmount, now)
      : computeUpgradeProration({
          periodStart,
          periodEnd: sub.endsAt,
          paidAmount,
          targetPrice: plan.priceAmount,
          now,
        });
  if (!pr.ok) {
    throw new OrderEngineError("invalid", "error" in pr ? pr.error : "proration failed", 400);
  }
  const snapshot = prorationToSnapshot(sub.id, {
    periodStart,
    periodEnd: sub.endsAt,
    paidAmount,
    targetPrice: plan.priceAmount,
    now,
  }, pr);

  await db.transaction(async (tx) => {
    await tx
      .update(shopOrders)
      .set({
        totalAmount: pr.charge,
        metadata: { ...((order.metadata as object) ?? {}), upgradeProration: snapshot },
        updatedAt: new Date(),
      })
      .where(eq(shopOrders.id, orderId));
    await tx
      .update(shopOrderItems)
      .set({
        unitPrice: pr.charge,
        lineTotal: pr.charge,
        configJson: { ...cfg, upgradeApplied: true, upgradeProration: snapshot },
      })
      .where(eq(shopOrderItems.id, item.id));
  });
}