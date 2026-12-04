/** کدهای خطای verify از مستند زرین‌پال (غیر از 100 و 101) — ناموفق قطعی */
export const ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES = new Set([
  -9, -10, -11, -12, -15, -16, -17, -18, -19, -20, -21, -22, -33, -34, -35,
  -40, -41, -42, -50, -51, -52, -53, -54,
]);

export function isZarinpalVerifySuccessCode(code: number): boolean {
  return code === 100 || code === 101;
}

export function classifyZarinpalVerifyCode(code: number | undefined): "success" | "retry" | "failed" {
  if (code === 100 || code === 101) return "success";
  if (code == null || Number.isNaN(code)) return "retry";
  if (ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES.has(code)) return "failed";
  return "retry";
}