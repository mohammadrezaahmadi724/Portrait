import { isModuleEnabled } from "../modules/registry";

/** Reverse طبق مستند زرین‌پال — فقط با ZARINPAL_REVERSE_ENABLED=true */
export async function reverseZarinpalPayment(_input: {
  paymentId: string;
  adminUserId: string;
}) {
  if (!(await isModuleEnabled("zarinpal_reverse"))) {
    return { ok: false as const, message: "module disabled" };
  }
  if (process.env.ZARINPAL_REVERSE_ENABLED !== "true") {
    return { ok: false as const, message: "ZARINPAL_REVERSE_ENABLED not true" };
  }
  return { ok: false as const, message: "نیازمند بررسی — پیاده‌سازی API reverse" };
}