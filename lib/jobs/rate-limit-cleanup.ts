import { lt, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { ipRateLimits } from "../../db/schema";

export const RATE_LIMIT_CLEANUP_JOB = "rate_limit_cleanup";

export async function runRateLimitCleanup() {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const cutoff = new Date(Date.now() - 7 * 86400000);
  await db.delete(ipRateLimits).where(lt(ipRateLimits.updatedAt, cutoff));
  await db.execute(sql`
    DELETE FROM partner_rate_events
    WHERE created_at < ${cutoff}
  `);
  return { ok: true, message: "cleaned" };
}