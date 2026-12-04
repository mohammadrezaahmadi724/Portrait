"use server";

import { randomUUID } from "crypto";
import { checkoutFromWebsite } from "../../../../lib/checkout/website-checkout";

export async function startWalletTopup(formData: FormData) {
  const amount = BigInt(String(formData.get("amountRial") ?? "0"));
  if (amount <= BigInt(0)) throw new Error("invalid amount");
  const paymentMethod = String(formData.get("paymentMethod") ?? "zarinpal") as
    | "zarinpal"
    | "wallet";
  if (paymentMethod === "wallet") throw new Error("use zarinpal for topup");
  const checkoutNonce =
    String(formData.get("checkoutNonce") ?? "").trim() || randomUUID();
  await checkoutFromWebsite({
    paymentMethod,
    topupRial: amount,
    checkoutNonce,
  });
}