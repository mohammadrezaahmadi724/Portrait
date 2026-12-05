import { and, eq, inArray } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { zarinpalVerifyDetailed, type ZarinpalVerifyOutcome } from "./zarinpal-adapter";
import { isZarinpalVerifySuccessCode } from "./zarinpal-verify-codes";
import { zarinpalReconcileMaxAgeHours } from "./zarinpal-env";
import { ZARINPAL_OPEN_PAYMENT_STATUSES } from "./zarinpal-open-statuses";
import { applyVerifySuccessOnReconcile } from "./payment-reconcile-apply";
import { isPaymentTooOldForReconcile } from "./reconcile-age";

export type ReconcilePaymentRow = typeof shopPayments.$inferSelect;

export { isPaymentTooOldForReconcile } from "./reconcile-age";

export async function reconcilePaymentRows(
  db: PortraitDb,
  rows: ReconcilePaymentRow[],
  limit: number,
  minAge: number,
  verifyFn: (
    input: Parameters<typeof zarinpalVerifyDetailed>[0]
  ) => Promise<ZarinpalVerifyOutcome> = zarinpalVerifyDetailed
) {
  let fixed = 0;
  let pending = 0;
  let skippedOld = 0;
  const maxAgeH = zarinpalReconcileMaxAgeHours();
  const youngest = maxAgeH != null ? new Date(Date.now() - maxAgeH * 3600_000) : null;
  for (const payment of rows.slice(0, limit)) {
    if (isPaymentTooOldForReconcile(payment.createdAt, new Date(), maxAgeH)) {
      skippedOld += 1;
      continue;
    }
    if (!payment.authority) continue;
    const orderRows = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, payment.orderId))
      .limit(1);
    const order = orderRows[0];
    if (!order || payment.amount !== order.totalAmount) continue;
    const verify = await verifyFn({
      authority: payment.authority,
      amount: payment.amount,
      paymentCreatedAt: payment.createdAt,
    });
    if (verify.ok === false && "retry" in verify && verify.retry) {
      await db
        .update(shopPayments)
        .set({
          status: "verify_pending",
          lastError: verify.error,
        })
        .where(eq(shopPayments.id, payment.id));
      pending += 1;
      continue;
    }
    if (
      verify.ok &&
      verify.code != null &&
      isZarinpalVerifySuccessCode(verify.code)
    ) {
      await db.transaction(async (tx) => {
        const out = await applyVerifySuccessOnReconcile(
          tx,
          payment.id,
          verify.refId,
          verify.code!
        );
        if (out) fixed += 1;
      });
      continue;
    }
    if (verify.ok === false && "failed" in verify && verify.failed && verify.code != null) {
      await db
        .update(shopPayments)
        .set({
          status: "failed",
          lastError: verify.error,
          rawCallback: { reconcile: true, code: verify.code },
        })
        .where(
          and(
            eq(shopPayments.id, payment.id),
            inArray(shopPayments.status, [...ZARINPAL_OPEN_PAYMENT_STATUSES])
          )
        );
    }
  }
  return {
    ok: true as const,
    message: `reconcile verify: fixed=${fixed} verify_pending=${pending} skipped_old=${skippedOld} minAge=${minAge}`,
    fixed,
    skippedOld,
  };
}