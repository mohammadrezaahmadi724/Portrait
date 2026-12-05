export function zarinpalReconcileMinAgeMinutes(): number | null {
  const raw = process.env.ZARINPAL_RECONCILE_MIN_AGE_MINUTES?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export function zarinpalReconcileMaxAgeHours(): number | null {
  const raw = process.env.ZARINPAL_RECONCILE_MAX_AGE_HOURS?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

export function zarinpalAuthorityTtlMinutes(): number | null {
  const raw = process.env.ZARINPAL_AUTHORITY_TTL_MINUTES?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}