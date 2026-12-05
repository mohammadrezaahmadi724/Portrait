export type UpgradeProrationInput = {
  periodStart: Date;
  periodEnd: Date;
  paidAmount: bigint;
  targetPrice: bigint;
  now: Date;
};

export type UpgradeProrationResult =
  | {
      ok: true;
      remainingSeconds: number;
      totalSeconds: number;
      priceDiff: bigint;
      charge: bigint;
      paidAmount: bigint;
      targetPrice: bigint;
    }
  | { ok: false; error: string };

function halfUpDivide(numerator: bigint, denominator: bigint): bigint {
  if (denominator === BigInt(0)) return BigInt(0);
  const sign = numerator < BigInt(0) !== denominator < BigInt(0) ? BigInt(-1) : BigInt(1);
  const a = numerator < BigInt(0) ? -numerator : numerator;
  const b = denominator < BigInt(0) ? -denominator : denominator;
  return sign * ((a + b / BigInt(2)) / b);
}

/** مابه‌التفاوت قیمت پلن برای زمان باقی‌مانده؛ پایان دوره عوض نمی‌شود */
export function computeUpgradeProration(input: UpgradeProrationInput): UpgradeProrationResult {
  const startMs = input.periodStart.getTime();
  const endMs = input.periodEnd.getTime();
  const totalSeconds = Math.floor((endMs - startMs) / 1000);
  if (totalSeconds <= 0) {
    return { ok: false, error: "invalid period length" };
  }
  const nowMs = input.now.getTime();
  const effectiveStartMs = Math.max(startMs, nowMs);
  if (effectiveStartMs >= endMs) {
    return { ok: false, error: "تمدید کنید" };
  }
  let remainingSeconds = Math.floor((endMs - effectiveStartMs) / 1000);
  if (remainingSeconds < 0) remainingSeconds = 0;
  if (remainingSeconds > totalSeconds) remainingSeconds = totalSeconds;

  if (remainingSeconds === 0) {
    return { ok: false, error: "تمدید کنید" };
  }

  const priceDiff = input.targetPrice - input.paidAmount;
  if (priceDiff <= BigInt(0)) {
    return { ok: false, error: "کاهش پلن یا ارتقای رایگان فعال نیست؛ تمدید دوره را از فروشگاه انجام دهید." };
  }

  const charge = halfUpDivide(
    priceDiff * BigInt(remainingSeconds),
    BigInt(totalSeconds)
  );
  if (charge <= BigInt(0)) {
    return { ok: false, error: "تمدید کنید" };
  }

  return {
    ok: true,
    remainingSeconds,
    totalSeconds,
    priceDiff,
    charge,
    paidAmount: input.paidAmount,
    targetPrice: input.targetPrice,
  };
}

export type ProrationBillingSegment = {
  periodStart: Date;
  periodEnd: Date;
  paidAmount: bigint;
};

/** مابه‌التفاوت روی چند بازه (دورهٔ جاری + دورهٔ پیش‌پرداخت‌شده) */
export function computeUpgradeProrationSegments(
  segments: ProrationBillingSegment[],
  targetPrice: bigint,
  now: Date
): UpgradeProrationResult {
  let chargeSum = BigInt(0);
  let remainingSum = 0;
  let totalSum = 0;
  let usedPaid = BigInt(0);
  let any = false;

  for (const seg of segments) {
    const r = computeUpgradeProration({
      periodStart: seg.periodStart,
      periodEnd: seg.periodEnd,
      paidAmount: seg.paidAmount,
      targetPrice,
      now,
    });
    if (!r.ok) continue;
    any = true;
    chargeSum += r.charge;
    remainingSum += r.remainingSeconds;
    totalSum += r.totalSeconds;
    usedPaid = seg.paidAmount;
  }

  if (!any) {
    return { ok: false, error: "تمدید کنید" };
  }
  const priceDiff = targetPrice - usedPaid;
  if (chargeSum <= BigInt(0)) {
    return { ok: false, error: "تمدید کنید" };
  }
  return {
    ok: true,
    remainingSeconds: remainingSum,
    totalSeconds: totalSum,
    priceDiff,
    charge: chargeSum,
    paidAmount: usedPaid,
    targetPrice,
  };
}

export type UpgradeProrationSnapshot = {
  subscriptionId: string;
  periodStart: string;
  periodEnd: string;
  paidAmount: string;
  targetPrice: string;
  priceDiff: string;
  remainingSeconds: number;
  totalSeconds: number;
  charge: string;
  computedAt: string;
};

export function prorationToSnapshot(
  subscriptionId: string,
  input: UpgradeProrationInput,
  result: Extract<UpgradeProrationResult, { ok: true }>
): UpgradeProrationSnapshot {
  return {
    subscriptionId,
    periodStart: input.periodStart.toISOString(),
    periodEnd: input.periodEnd.toISOString(),
    paidAmount: input.paidAmount.toString(),
    targetPrice: input.targetPrice.toString(),
    priceDiff: result.priceDiff.toString(),
    remainingSeconds: result.remainingSeconds,
    totalSeconds: result.totalSeconds,
    charge: result.charge.toString(),
    computedAt: input.now.toISOString(),
  };
}