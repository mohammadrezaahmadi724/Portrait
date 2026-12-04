import { and, eq, inArray, or } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { zarinpalVerifyDetailed } from "./zarinpal-adapter";
import { finalizeVerifiedPaymentInTx } from "./service";
import { isZarinpalVerifySuccessCode } from "./zarinpal-verify-codes";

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
          eq(shopPayments.status, "verify_pending")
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
  const rows = await db
    .select()
    .from(shopPayments)
    .where(
      and(
        eq(shopPayments.gateway, "zarinpal"),
        inArray(shopPayments.status, ["initiated", "verify_pending"])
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
            inArray(shopPayments.status, ["initiated", "verify_pending"])
          )
        );
    }
  }
  return {
    ok: true as const,
    message: `reconcile verify: fixed=${fixed} verify_pending=${pending}`,
    fixed,
  };
}