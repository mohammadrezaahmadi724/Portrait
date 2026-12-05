/**
 * کدهای رسمی از https://www.zarinpal.com/docs/paymentGateway/errorList.html
 * retry: -12, -52
 * -51: ناموفق فقط اگر سن پرداخت از آستانهٔ reconcile بیشتر باشد
 */

export const ZARINPAL_VERIFY_RETRY_CODES = new Set([-12, -52]);

export const ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES = new Set([
  -9, -10, -11, -13, -14, -15, -16, -17, -18, -19,
  -40, -41, -50, -53, -54, -55,
]);

export const ZARINPAL_MAX_AMOUNT_RIAL = BigInt(1_000_000_000);

export function isZarinpalVerifySuccessCode(code: number): boolean {
  return code === 100 || code === 101;
}

export function classifyZarinpalVerifyCode(
  code: number | undefined,
  ctx?: { paymentAgeMinutes?: number; reconcileMinAgeMinutes?: number | null }
): "success" | "retry" | "failed" {
  if (code === 100 || code === 101) return "success";
  if (code == null || Number.isNaN(code)) return "retry";
  if (ZARINPAL_VERIFY_RETRY_CODES.has(code)) return "retry";
  if (code === -51) {
    const minAge = ctx?.reconcileMinAgeMinutes;
    const age = ctx?.paymentAgeMinutes ?? 0;
    if (minAge != null && age > minAge) return "failed";
    return "retry";
  }
  if (ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES.has(code)) return "failed";
  return "retry";
}

export function paymentAgeMinutes(createdAt: Date, now = new Date()): number {
  return (now.getTime() - createdAt.getTime()) / 60_000;
}