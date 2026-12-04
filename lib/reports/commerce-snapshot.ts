import { and, eq, gte, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  internalQueueJobs,
  shopOrders,
  shopPayments,
} from "../../db/schema";

export async function loadCommerceAdminSnapshot() {
  const db = getDb();
  if (!db) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const daily = await db
    .select({
      total: sql<string>`coalesce(sum(${shopOrders.totalAmount}), 0)`,
    })
    .from(shopOrders)
    .where(
      and(
        gte(shopOrders.updatedAt, start),
        eq(shopOrders.status, "completed"),
        eq(shopOrders.currency, "IRR")
      )
    );
  const byStatus = await db
    .select({
      status: shopOrders.status,
      c: sql<number>`count(*)::int`,
    })
    .from(shopOrders)
    .groupBy(shopOrders.status);
  const refundRequired = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(shopPayments)
    .where(eq(shopPayments.status, "refund_required"));
  const queueDepth = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.status, "pending"));
  const failedJobs = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.status, "failed"));
  return {
    dailyIrrSales: daily[0]?.total ?? "0",
    ordersByStatus: byStatus,
    refundRequiredCount: refundRequired[0]?.c ?? 0,
    queueDepth: queueDepth[0]?.c ?? 0,
    failedJobs: failedJobs[0]?.c ?? 0,
  };
}