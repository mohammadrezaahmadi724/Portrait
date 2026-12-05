import { sql } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";

export async function fetchDailyOrderCounts(db: PortraitDb, days = 7): Promise<number[]> {
  const rows = await db.execute(sql`
    WITH days AS (
      SELECT generate_series(
        date_trunc('day', now()) - (${days - 1}::int || ' days')::interval,
        date_trunc('day', now()),
        '1 day'::interval
      )::date AS d
    )
    SELECT d.d AS day, coalesce(c.c, 0)::int AS c
    FROM days d
    LEFT JOIN (
      SELECT date_trunc('day', created_at)::date AS day, count(*)::int AS c
      FROM shop_orders
      WHERE created_at >= now() - (${days}::int || ' days')::interval
      GROUP BY 1
    ) c ON c.day = d.d
    ORDER BY d.d ASC
  `);
  const list = rows as unknown as { c: number }[];
  return list.map((r) => Number(r.c) || 0);
}