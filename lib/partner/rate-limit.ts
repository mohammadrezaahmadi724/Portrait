import { sql } from "drizzle-orm";
import { getDb } from "../../db/client";

export async function checkPartnerRateLimitAtomic(
  partnerId: string,
  limitPerMinute: number
): Promise<boolean> {
  const db = getDb();
  if (!db) return true;
  const bucket = new Date().toISOString().slice(0, 16);
  const rows = await db.execute(sql`
    INSERT INTO partner_rate_events (partner_id, bucket_minute, count)
    VALUES (${partnerId}, ${bucket}, 1)
    ON CONFLICT (partner_id, bucket_minute)
    DO UPDATE SET count = partner_rate_events.count + 1
    RETURNING count
  `);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerMinute;
}