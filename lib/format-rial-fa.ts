/** نمایش مبلغ ریال با جداکنندهٔ فارسی (٬) */
export function formatRialFa(amount: bigint | number): string {
  const n = typeof amount === "bigint" ? amount.toString() : String(Math.trunc(amount));
  const neg = n.startsWith("-");
  const digits = neg ? n.slice(1) : n;
  const parts: string[] = [];
  for (let i = digits.length; i > 0; i -= 3) {
    parts.unshift(digits.slice(Math.max(0, i - 3), i));
  }
  const formatted = parts.join("٬");
  return `${neg ? "−" : ""}${formatted} ریال`;
}