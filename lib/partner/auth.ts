import { createHash } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { partnerApps, partnerRateEvents } from "../../db/schema";

export function hashPartnerToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function authenticatePartner(
  bearerToken: string | null
): Promise<{ partner: typeof partnerApps.$inferSelect } | { error: string; status: number }> {
  if (!bearerToken?.startsWith("Bearer ")) {
    return { error: "unauthorized", status: 401 };
  }
  const token = bearerToken.slice(7).trim();
  const hash = hashPartnerToken(token);
  const db = getDb();
  if (!db) return { error: "database not configured", status: 503 };
  const rows = await db
    .select()
    .from(partnerApps)
    .where(and(eq(partnerApps.tokenHash, hash), eq(partnerApps.enabled, true)))
    .limit(1);
  const partner = rows[0];
  if (!partner) return { error: "unauthorized", status: 401 };
  return { partner };
}

export async function checkPartnerRateLimit(partnerId: string, limitPerMinute: number) {
  const db = getDb();
  if (!db) return true;
  const bucket = new Date().toISOString().slice(0, 16);
  const rows = await db
    .select()
    .from(partnerRateEvents)
    .where(
      and(
        eq(partnerRateEvents.partnerId, partnerId),
        eq(partnerRateEvents.bucketMinute, bucket)
      )
    )
    .limit(1);
  const current = rows[0]?.count ?? 0;
  if (current >= limitPerMinute) return false;
  if (rows[0]) {
    await db
      .update(partnerRateEvents)
      .set({ count: sql`${partnerRateEvents.count} + 1` })
      .where(eq(partnerRateEvents.id, rows[0].id));
  } else {
    await db.insert(partnerRateEvents).values({
      partnerId,
      bucketMinute: bucket,
      count: 1,
    });
  }
  return true;
}