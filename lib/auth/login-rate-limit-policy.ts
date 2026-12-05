export const PER_EMAIL_FAIL_LIMIT = 25;
export const GLOBAL_FAIL_ALERT_THRESHOLD = 120;

export function loginEmailBackoffDelayMs(failCount: number): number {
  const capped = Math.min(Math.max(failCount, 0), PER_EMAIL_FAIL_LIMIT);
  return Math.min(capped * 80, 3000);
}