/** نرمال‌سازی موبایل ایران برای sms.ir — بدون حدس فرمت بین‌المللی */
export function normalizeSmsIrMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("09")) {
    return `9${digits.slice(2)}`;
  }
  if (digits.length === 10 && digits.startsWith("9")) {
    return digits;
  }
  if (digits.length === 12 && digits.startsWith("98")) {
    return digits.slice(2);
  }
  return null;
}