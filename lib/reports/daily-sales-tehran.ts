import { and, eq, gte, isNotNull, lt, ne, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";

function tehranDayBounds(now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const day = fmt.format(now);
  const start = new Date(`${day}T00:00:00+03:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60_000);
  return { start, end, day };
}

export async function dailySalesTehranTable() {
  const db = getDb();
  if (!db) return null;
  const { start, end, day } = tehranDayBounds();
  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${shopPayments.amount}), 0)`,
    })
    .from(shopPayments)
    .innerJoin(shopOrders, eq(shopOrders.id, shopPayments.orderId))
    .where(
      and(
        eq(shopPayments.status, "verified"),
        isNotNull(shopPayments.verifiedAt),
        gte(shopPayments.verifiedAt, start),
        lt(shopPayments.verifiedAt, end),
        sql`(${shopOrders.metadata}->>'kind') IS DISTINCT FROM 'wallet_topup'`
      )
    );
  const wallet = await db
    .select({
      total: sql<string>`coalesce(sum(${shopPayments.amount}), 0)`,
    })
    .from(shopPayments)
    .innerJoin(shopOrders, eq(shopOrders.id, shopPayments.orderId))
    .where(
      and(
        eq(shopPayments.status, "verified"),
        gte(shopPayments.verifiedAt, start),
        lt(shopPayments.verifiedAt, end),
        eq(sql`${shopOrders.metadata}->>'kind'`, "wallet_topup")
      )
    );
  return {
    dayTehran: day,
    productSalesIrr: rows[0]?.total ?? "0",
    walletTopupIrr: wallet[0]?.total ?? "0",
  };
}