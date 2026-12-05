export function isPaymentTooOldForReconcile(
  createdAt: Date,
  now: Date,
  maxAgeHours: number | null
) {
  if (maxAgeHours == null) return false;
  const youngest = new Date(now.getTime() - maxAgeHours * 3600_000);
  return createdAt <= youngest;
}