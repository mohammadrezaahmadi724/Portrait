import { eq } from "drizzle-orm";
import type { PortraitDbTx } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopPlans,
  shopSubscriptions,
} from "../../db/schema";
import { upgradeSubscriptionPlanInTx } from "./lifecycle";

export async function finalizeUpgradeSubscriptionInTx(
  tx: PortraitDbTx,
  orderId: string,
  paymentAmount: bigint
): Promise<"ok" | "refund_required" | "skip"> {
  const [order] = await tx.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order) return "skip";
  const meta = order.metadata as {
    upgradeProration?: Record<string, string>;
    upgradeCompleted?: boolean;
  };
  const snap = meta.upgradeProration;
  if (!snap?.subscriptionId || !snap.charge || !snap.periodEnd) return "skip";
  if (meta.upgradeCompleted) return "ok";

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
  if (cfg?.upgradeCompleted) return "ok";
  if (!cfg?.upgradeSubscriptionId || !cfg.targetPlanId) return "refund_required";

  const [sub] = await tx
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, snap.subscriptionId))
    .limit(1);
  if (!sub || sub.status !== "active") return "refund_required";
  if (sub.endsAt.toISOString() !== snap.periodEnd) return "refund_required";

  const periodStart = sub.currentPeriodStart ?? sub.startedAt;
  if (snap.periodStart && snap.periodStart !== periodStart.toISOString()) {
    return "refund_required";
  }

  const charge = BigInt(snap.charge);
  if (paymentAmount !== charge) return "refund_required";

  await upgradeSubscriptionPlanInTx(tx, {
    subscriptionId: cfg.upgradeSubscriptionId,
    targetPlanId: cfg.targetPlanId,
    userId: order.userId!,
  });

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