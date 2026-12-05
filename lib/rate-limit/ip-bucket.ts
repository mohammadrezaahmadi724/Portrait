import { sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { isTrustProxyEnabled } from "../http/client-ip";

export async function checkIpRateLimit(
  bucketKey: string,
  limitPerWindow: number
): Promise<boolean> {
  if (!isTrustProxyEnabled()) {
    return true;
  }
  const db = getDb();
  if (!db) return true;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const key = `ip:${bucketKey}:${windowSlot}`;
  const rows = await db.execute(sql`
  INSERT INTO ip_rate_limits (bucket_key, count)
  VALUES (${key}, 1)
  ON CONFLICT (bucket_key)
  DO UPDATE SET count = ip_rate_limits.count + 1
  RETURNING count
`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerWindow;
}

export async function checkUserRateLimit(
  userId: string,
  action: string,
  limitPerWindow: number
): Promise<boolean> {
  const db = getDb();
  if (!db) return true;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const key = `user:${userId}:${action}:${windowSlot}`;
  const rows = await db.execute(sql`
  INSERT INTO ip_rate_limits (bucket_key, count)
  VALUES (${key}, 1)
  ON CONFLICT (bucket_key)
  DO UPDATE SET count = ip_rate_limits.count + 1
  RETURNING count
`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerWindow;
}

/** محدودیت با کلید صریح (session/توکن/کاربر) — همیشه فعال، بدون سطل مشترک */
export async function checkScopedRateLimit(
  scopeKey: string,
  action: string,
  limitPerWindow: number
): Promise<boolean> {
  const db = getDb();
  if (!db) return true;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const safe = scopeKey.slice(0, 120);
  const key = `scope:${action}:${safe}:${windowSlot}`;
  const rows = await db.execute(sql`
  INSERT INTO ip_rate_limits (bucket_key, count)
  VALUES (${key}, 1)
  ON CONFLICT (bucket_key)
  DO UPDATE SET count = ip_rate_limits.count + 1
  RETURNING count
`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerWindow;
}