/** ضرب USD (رشته یا عدد با اعشار) در نرخ IRR/USD و گرد کردن به ریال صحیح */
export function usdToIrrRounded(usd: string, rateIrrPerUsd: string): bigint {
  const usdParts = usd.trim().split(".");
  const whole = BigInt(usdParts[0] || "0");
  const frac = (usdParts[1] ?? "").padEnd(4, "0").slice(0, 4);
  const usdMicro = whole * BigInt(10000) + BigInt(frac || "0");
  const rateParts = rateIrrPerUsd.trim().split(".");
  const rateWhole = BigInt(rateParts[0] || "0");
  const rateFrac = (rateParts[1] ?? "").padEnd(2, "0").slice(0, 2);
  const rateCents = rateWhole * BigInt(100) + BigInt(rateFrac || "0");
  const irr = (usdMicro * rateCents) / BigInt(10000);
  return irr / BigInt(100);
}

export const ZARINPAL_MIN_AMOUNT_RIAL = BigInt(10000);