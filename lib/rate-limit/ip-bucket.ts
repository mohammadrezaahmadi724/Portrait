import { sql } from "drizzle-orm";
import { getDb } from "../../db/client";

export async function checkIpRateLimit(
  bucketKey: string,
  limitPerWindow: number
): Promise<boolean> {
  const db = getDb();
  if (!db) return true;
  const rows = await db.execute(sql`
  INSERT INTO ip_rate_limits (bucket_key, count)
  VALUES (${bucketKey}, 1)
  ON CONFLICT (bucket_key)
  DO UPDATE SET count = ip_rate_limits.count + 1
  RETURNING count
`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerWindow;
}