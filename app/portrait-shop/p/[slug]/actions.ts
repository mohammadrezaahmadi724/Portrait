"use server";

import { checkoutFromWebsite } from "../../../../lib/checkout/website-checkout";
import { OrderEngineError } from "../../../../lib/store/order-errors";

export async function startCheckout(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const planId = String(formData.get("planId") ?? "") || undefined;
  const paymentMethod = String(formData.get("paymentMethod") ?? "zarinpal") as
    | "zarinpal"
    | "wallet";
  const domain = String(formData.get("domain") ?? "");
  const checkoutNonce = String(formData.get("checkoutNonce") ?? "");
  const accountDeliveryType = String(formData.get("accountDeliveryType") ?? "");
  if (!productId) {
    throw new Error("invalid");
  }
  try {
    await checkoutFromWebsite({
      productId,
      planId,
      paymentMethod,
      domain: domain || undefined,
      checkoutNonce,
      accountDeliveryType: accountDeliveryType || undefined,
    });
  } catch (e) {
    if (e instanceof OrderEngineError) {
      throw new Error(e.message);
    }
    throw e;
  }
}