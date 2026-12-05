/** حداکثر سن snapshot proration قبل از ایجاد پرداخت جدید (دقیقه). خالی = TTL authority زرین‌پال */
export function upgradeProrationSnapshotMaxAgeMinutes(): number | null {
  const raw = process.env.UPGRADE_PRORATION_SNAPSHOT_MAX_AGE_MINUTES?.trim();
  if (raw) {
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  const ttl = process.env.ZARINPAL_AUTHORITY_TTL_MINUTES?.trim();
  if (ttl) {
    const n = Number(ttl);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

export function isUpgradeProrationSnapshotStale(
  computedAtIso: string,
  paymentCreatedAt: Date
): boolean {
  const computedAt = new Date(computedAtIso);
  if (Number.isNaN(computedAt.getTime())) return true;
  if (computedAt.getTime() > paymentCreatedAt.getTime()) return false;
  const maxMin = upgradeProrationSnapshotMaxAgeMinutes();
  if (maxMin == null) {
    return computedAt.getTime() < paymentCreatedAt.getTime();
  }
  const ageMin = (paymentCreatedAt.getTime() - computedAt.getTime()) / 60_000;
  return ageMin > maxMin;
}