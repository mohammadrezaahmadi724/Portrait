import { sql } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";

export async function fetchDailyOrderCounts(db: PortraitDb, days = 7): Promise<number[]> {
  const rows = await db.execute(sql`
    SELECT date_trunc('day', created_at) AS d, count(*)::int AS c
    FROM shop_orders
    WHERE created_at >= now() - (${days}::int || ' days')::interval
    GROUP BY 1
    ORDER BY 1 ASC
  `);
  const list = rows as unknown as { c: number }[];
  return list.map((r) => Number(r.c) || 0);
}