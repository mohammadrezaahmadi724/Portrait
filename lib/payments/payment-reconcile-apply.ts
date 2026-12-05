import { and, eq, or } from "drizzle-orm";
import type { PortraitDbTx } from "../../db/client";
import { shopPayments } from "../../db/schema";
import { finalizeVerifiedPaymentInTx } from "./service";

export async function applyVerifySuccessOnReconcile(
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