import { and, eq, inArray, lt, or } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { zarinpalVerifyDetailed } from "./zarinpal-adapter";
import { finalizeVerifiedPaymentInTx } from "./service";
import { isZarinpalVerifySuccessCode, paymentAgeMinutes } from "./zarinpal-verify-codes";
import { zarinpalReconcileMinAgeMinutes } from "./zarinpal-env";
import { ZARINPAL_OPEN_PAYMENT_STATUSES } from "./zarinpal-open-statuses";

export function zarinpalReconcileCandidateStatuses() {
  return [...ZARINPAL_OPEN_PAYMENT_STATUSES];
}

async function applyVerifySuccess(
  tx: PortraitDbTx,
  paymentId: string,
  refId: string,
  code: number
) {
  const [verified] = await tx
    .update(shopPayments)
    .set({
      status: "verified",
      refId,
      verifiedAt: new Date(),
      lastError: null,
      rawCallback: { reconcile: true, code, refId },
    })
    .where(
      and(
        eq(shopPayments.id, paymentId),
        or(
          eq(shopPayments.status, "initiated"),
          eq(shopPayments.status, "verify_pending"),
          eq(shopPayments.status, "failed"),
          eq(shopPayments.status, "expired")
        )
      )
    )
    .returning();
  if (!verified) return null;
  await finalizeVerifiedPaymentInTx(tx, verified);
  return verified;
}

export async function reconcilePendingZarinpalPayments(limit = 50) {
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db", fixed: 0 };
  const minAge = zarinpalReconcileMinAgeMinutes();
  if (minAge == null) {
    return {
      ok: true as const,
      message: "ZARINPAL_RECONCILE_MIN_AGE_MINUTES not set; skipped",
      fixed: 0,
    };
  }
  const cutoff = new Date(Date.now() - minAge * 60_000);
  const rows = await db
    .select()
    .from(shopPayments)
    .where(
      and(
        eq(shopPayments.gateway, "zarinpal"),
        inArray(shopPayments.status, zarinpalReconcileCandidateStatuses()),
        lt(shopPayments.createdAt, cutoff)
      )
    )
    .limit(limit);
  let fixed = 0;
  let pending = 0;
  for (const payment of rows) {
    if (!payment.authority) continue;
    const orderRows = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, payment.orderId))
      .limit(1);
    const order = orderRows[0];
    if (!order || payment.amount !== order.totalAmount) continue;
    const verify = await zarinpalVerifyDetailed({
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
        const out = await applyVerifySuccess(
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
            inArray(shopPayments.status, zarinpalReconcileCandidateStatuses())
          )
        );
    }
  }
  return {
    ok: true as const,
    message: `reconcile verify: fixed=${fixed} verify_pending=${pending} minAge=${minAge}`,
    fixed,
  };
}

export { paymentAgeMinutes };