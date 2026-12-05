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
      credit: bigint;
      targetPrice: bigint;
      charge: bigint;
      creditExcess: bigint;
    }
  | { ok: false; error: string };

function halfUpDivide(numerator: bigint, denominator: bigint): bigint {
  if (denominator === BigInt(0)) return BigInt(0);
  const sign = numerator < BigInt(0) !== denominator < BigInt(0) ? BigInt(-1) : BigInt(1);
  const a = numerator < BigInt(0) ? -numerator : numerator;
  const b = denominator < BigInt(0) ? -denominator : denominator;
  return sign * ((a + b / BigInt(2)) / b);
}

export function computeUpgradeProration(input: UpgradeProrationInput): UpgradeProrationResult {
  const startMs = input.periodStart.getTime();
  const endMs = input.periodEnd.getTime();
  const totalSeconds = Math.floor((endMs - startMs) / 1000);
  if (totalSeconds <= 0) {
    return { ok: false, error: "invalid period length" };
  }
  const nowMs = input.now.getTime();
  let remainingSeconds = Math.floor((endMs - nowMs) / 1000);
  if (remainingSeconds < 0) remainingSeconds = 0;
  if (remainingSeconds > totalSeconds) remainingSeconds = totalSeconds;
  if (remainingSeconds === 0) {
    return {
      ok: true,
      remainingSeconds: 0,
      totalSeconds,
      credit: BigInt(0),
      targetPrice: input.targetPrice,
      charge: BigInt(0),
      creditExcess: BigInt(0),
    };
  }

  const credit = halfUpDivide(
    input.paidAmount * BigInt(remainingSeconds),
    BigInt(totalSeconds)
  );
  const targetPrice = input.targetPrice;
  let charge = targetPrice - credit;
  let creditExcess = BigInt(0);
  if (charge < BigInt(0)) {
    creditExcess = -charge;
    charge = BigInt(0);
  }

  return {
    ok: true,
    remainingSeconds,
    totalSeconds,
    credit,
    targetPrice,
    charge,
    creditExcess,
  };
}

export type UpgradeProrationSnapshot = {
  subscriptionId: string;
  periodStart: string;
  periodEnd: string;
  paidAmount: string;
  remainingSeconds: number;
  totalSeconds: number;
  credit: string;
  targetPrice: string;
  charge: string;
  creditExcess: string;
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
    remainingSeconds: result.remainingSeconds,
    totalSeconds: result.totalSeconds,
    credit: result.credit.toString(),
    targetPrice: result.targetPrice.toString(),
    charge: result.charge.toString(),
    creditExcess: result.creditExcess.toString(),
    computedAt: input.now.toISOString(),
  };
}