import { eq } from "drizzle-orm";
import type { PortraitDbTx } from "../../db/client";
import { shopOrderItems, shopOrders, shopPayments, shopSubscriptions } from "../../db/schema";

export async function validateUpgradePaymentBeforeFulfill(
  tx: PortraitDbTx,
  orderId: string,
  paymentAmount: bigint
): Promise<"ok" | "refund_required" | "skip"> {
  const [order] = await tx.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order) return "skip";
  const meta = order.metadata as { upgradeProration?: Record<string, string> };
  const snap = meta.upgradeProration;
  if (!snap?.subscriptionId || !snap.charge || !snap.periodEnd) return "skip";

  const [item] = await tx
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId))
    .limit(1);
  const cfg = item?.configJson as { upgradeSubscriptionId?: string; upgradeCompleted?: boolean };
  if (cfg?.upgradeCompleted) return "refund_required";

  const [sub] = await tx
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, snap.subscriptionId))
    .limit(1);
  if (!sub || sub.status !== "active") return "refund_required";
  if (sub.endsAt.toISOString() !== snap.periodEnd) return "refund_required";

  const charge = BigInt(snap.charge);
  if (paymentAmount !== charge) return "refund_required";

  const pays = await tx
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.orderId, orderId));
  if (pays.some((p) => p.status === "verified" && p.id)) {
    /* first verify only */
  }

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
    })
    .where(eq(shopOrders.id, orderId));

  return "ok";
}