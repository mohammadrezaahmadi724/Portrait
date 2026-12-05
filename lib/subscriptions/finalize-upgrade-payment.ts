import { and, eq, sql } from "drizzle-orm";
import type { PortraitDbTx } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopSubscriptions,
} from "../../db/schema";
import { OrderEngineError } from "../store/order-errors";
import { upgradeSubscriptionPlanInTx } from "./lifecycle";

export async function finalizeUpgradeSubscriptionInTx(
  tx: PortraitDbTx,
  orderId: string,
  paymentAmount: bigint
): Promise<"ok" | "refund_required" | "skip"> {
  const [order] = await tx.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order) return "skip";

  const [item] = await tx
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId))
    .limit(1);
  const cfg = item?.configJson as {
    upgradeSubscriptionId?: string;
    targetPlanId?: string;
    upgradeCompleted?: boolean;
  };
  const isUpgradeOrder = Boolean(cfg?.upgradeSubscriptionId && cfg?.targetPlanId);

  const meta = order.metadata as {
    upgradeProration?: Record<string, string>;
    upgradeCompleted?: boolean;
  };
  const snap = meta.upgradeProration;
  if (isUpgradeOrder && (!snap?.subscriptionId || !snap.charge || !snap.periodEnd)) {
    return "refund_required";
  }
  if (!snap?.subscriptionId || !snap.charge || !snap.periodEnd) return "skip";
  if (meta.upgradeCompleted || cfg?.upgradeCompleted) return "ok";

  const locked = await tx
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, snap.subscriptionId))
    .for("update");
  const sub = locked[0];
  if (!sub || sub.status !== "active") return "refund_required";
  if (sub.endsAt.toISOString() !== snap.periodEnd) return "refund_required";

  const periodStart = sub.currentPeriodStart ?? sub.startedAt;
  if (snap.periodStart && snap.periodStart !== periodStart.toISOString()) {
    return "refund_required";
  }

  const charge = BigInt(snap.charge);
  if (paymentAmount !== charge) return "refund_required";

  if (!cfg?.upgradeSubscriptionId || !cfg.targetPlanId || !order.userId) {
    return "refund_required";
  }

  await tx.execute(sql`SAVEPOINT finalize_upgrade`);
  try {
    await upgradeSubscriptionPlanInTx(tx, {
      subscriptionId: cfg.upgradeSubscriptionId,
      targetPlanId: cfg.targetPlanId,
      userId: order.userId,
    });
  } catch (e) {
    await tx.execute(sql`ROLLBACK TO SAVEPOINT finalize_upgrade`);
    if (e instanceof OrderEngineError) return "refund_required";
    return "refund_required";
  }
  await tx.execute(sql`RELEASE SAVEPOINT finalize_upgrade`);

  await tx
    .update(shopOrderItems)
    .set({
      configJson: { ...(item?.configJson as object), upgradeCompleted: true },
    })
    .where(eq(shopOrderItems.id, item!.id));
  await tx
    .update(shopOrders)
    .set({
      metadata: { ...meta, upgradeCompleted: true },
      updatedAt: new Date(),
    })
    .where(eq(shopOrders.id, orderId));

  return "ok";
}