export type RenewBillingPreview = {
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
};

type SubLike = {
  status: string;
  endsAt: Date;
  startedAt: Date | null;
};

export function computeRenewBillingPreview(
  sub: SubLike,
  durationDays: number,
  now: Date
): RenewBillingPreview {
  const earlyRenew = sub.status === "active" && sub.endsAt > now;
  const periodStart = earlyRenew ? sub.endsAt : now;
  const base = earlyRenew ? sub.endsAt : now;
  const ends = new Date(base.getTime() + durationDays * 86400000);
  return { billingPeriodStart: periodStart, billingPeriodEnd: ends };
}