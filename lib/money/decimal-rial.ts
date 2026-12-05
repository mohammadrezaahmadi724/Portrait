/** USD و نرخ با تا ۴ رقم اعشار (numeric 18,4)؛ گرد کردن ریال half-up */
export function usdToIrrRounded(usd: string, rateIrrPerUsd: string): bigint {
  const [uw, uf = ""] = usd.trim().split(".");
  const usdFrac = uf.padEnd(4, "0").slice(0, 4);
  const [rw, rf = ""] = rateIrrPerUsd.trim().split(".");
  const rateFrac = rf.padEnd(4, "0").slice(0, 4);
  const usdMicro = BigInt(uw || "0") * BigInt(10000) + BigInt(usdFrac || "0");
  const rateMicro =
    BigInt(rw || "0") * BigInt(10000) + BigInt(rateFrac || "0");
  const product = usdMicro * rateMicro;
  const half = BigInt(50_000_000);
  return (product + half) / BigInt(100_000_000);
}

export const ZARINPAL_MIN_AMOUNT_RIAL = BigInt(10000);