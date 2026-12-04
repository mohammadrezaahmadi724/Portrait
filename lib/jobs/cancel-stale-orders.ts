import { and, eq, lt, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrderItems, shopOrders, shopProducts } from "../../db/schema";

export const CANCEL_STALE_ORDERS_JOB = "cancel_stale_pending_orders";

export function orderPaymentTtlMinutes(): number | null {
  const raw = process.env.ORDER_PAYMENT_TTL_MINUTES?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

export async function runCancelStalePendingOrders() {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const ttl = orderPaymentTtlMinutes();
  if (ttl == null) {
    return { ok: true, message: "ORDER_PAYMENT_TTL_MINUTES not configured; skipped" };
  }
  const cutoff = new Date(Date.now() - ttl * 60_000);
  const stale = await db
    .select()
    .from(shopOrders)
    .where(
      and(eq(shopOrders.status, "pending_payment"), lt(shopOrders.createdAt, cutoff))
    )
    .limit(100);
  let cancelled = 0;
  for (const order of stale) {
    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(shopOrders)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(
          and(eq(shopOrders.id, order.id), eq(shopOrders.status, "pending_payment"))
        )
        .returning();
      if (!updated) return;
      const items = await tx
        .select()
        .from(shopOrderItems)
        .where(eq(shopOrderItems.orderId, order.id));
      for (const item of items) {
        if (!item.productId) continue;
        await tx
          .update(shopProducts)
          .set({
            digitalSold: sql`GREATEST(0, ${shopProducts.digitalSold} - ${item.quantity})`,
          })
          .where(eq(shopProducts.id, item.productId));
      }
      cancelled += 1;
    });
  }
  return { ok: true, message: `cancelled ${cancelled}` };
}