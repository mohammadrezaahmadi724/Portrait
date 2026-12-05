import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { panelUserNotifications } from "../../db/schema";

export async function countUnreadNotifications(userId: string): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const rows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(panelUserNotifications)
    .where(
      and(eq(panelUserNotifications.userId, userId), eq(panelUserNotifications.read, false))
    );
  return Number(rows[0]?.c ?? 0);
}