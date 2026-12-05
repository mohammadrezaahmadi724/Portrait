import { and, eq } from "drizzle-orm";
import type { PortraitDbTx } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { enqueuePostOrderPaidInTx } from "./post-order-enqueue";
import { finalizeUpgradeSubscriptionInTx } from "../subscriptions/finalize-upgrade-payment";
import { enqueueOrderReceiptNotificationsInTx } from "../jobs/order-receipt-notify";
import { enqueueManualRefundInTx } from "./manual-refund-queue";

async function markOrderPaidInTx(tx: PortraitDbTx, orderId: string) {
  const [updated] = await tx
    .update(shopOrders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(and(eq(shopOrders.id, orderId), eq(shopOrders.status, "pending_payment")))
    .returning();
  return updated ?? null;
}

export type CompletePaidOrderResult =
  | { ok: true; duplicate?: boolean; orderId: string; receiptEnqueued?: boolean }
  | { ok: false; status: number; error: string; refundRequired?: boolean };

export async function completePaidOrderInTx(
  tx: PortraitDbTx,
  payment: typeof shopPayments.$inferSelect
): Promise<CompletePaidOrderResult> {
  const orderRows = await tx
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) {
    return { ok: false, status: 404, error: "order not found" };
  }
  if (order.status !== "pending_payment") {
    if (
      order.status === "paid" ||
      order.status === "fulfillment" ||
      order.status === "completed"
    ) {
      return { ok: true, duplicate: true, orderId: payment.orderId };
    }
    if (order.status === "cancelled") {
      return { ok: false, status: 409, error: "order cancelled" };
    }
    return { ok: false, status: 409, error: "order not payable" };
  }

  const upgrade = await finalizeUpgradeSubscriptionInTx(tx, payment.orderId, payment.amount);
  if (upgrade === "refund_required") {
    await tx
      .update(shopPayments)
      .set({
        status: "refund_required",
        lastError: "upgrade validation failed",
      })
      .where(eq(shopPayments.id, payment.id));
    await enqueueManualRefundInTx(tx, {
      paymentId: payment.id,
      orderId: payment.orderId,
      reason: "upgrade_validation_failed",
    });
    return {
      ok: false,
      status: 409,
      error: "upgrade validation failed",
      refundRequired: true,
    };
  }

  const paid = await markOrderPaidInTx(tx, payment.orderId);
  if (!paid) {
    return { ok: true, duplicate: true, orderId: payment.orderId };
  }

  await enqueuePostOrderPaidInTx(tx, payment.orderId);
  const receiptEnqueued = await enqueueOrderReceiptNotificationsInTx(tx, payment.orderId);

  return { ok: true, duplicate: false, orderId: payment.orderId, receiptEnqueued };
}