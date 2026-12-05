type Bucket = { count: number; windowStart: number };

const buckets = new Map<string, Bucket>();

export function checkInMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const slot = Math.floor(now / windowMs);
  const fullKey = `${key}:${slot}`;
  const row = buckets.get(fullKey);
  if (!row || row.windowStart !== slot) {
    buckets.set(fullKey, { count: 1, windowStart: slot });
    return true;
  }
  row.count += 1;
  return row.count <= limit;
}

export function __resetLivenessRateLimitForTests(): void {
  buckets.clear();
}