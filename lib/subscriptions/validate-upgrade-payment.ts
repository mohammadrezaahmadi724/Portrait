import type { PortraitDbTx } from "../../db/client";
import { finalizeUpgradeSubscriptionInTx } from "./finalize-upgrade-payment";

/** @deprecated اعتبارسنجی در finalize پرداخت (`finalizeUpgradeSubscriptionInTx`) */
export async function validateUpgradePaymentBeforeFulfill(
  tx: PortraitDbTx,
  orderId: string,
  paymentAmount: bigint
): Promise<"ok" | "refund_required" | "skip"> {
  return finalizeUpgradeSubscriptionInTx(tx, orderId, paymentAmount);
}