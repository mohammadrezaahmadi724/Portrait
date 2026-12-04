import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopProducts,
} from "../../db/schema";
import type { OrderSource } from "./constants";
import { assertShopAcceptsOrders } from "./shop-sales";
import { assertUserMayPurchaseProduct } from "./purchase-gate";
import { isModuleEnabled } from "../modules/registry";

export type CreateOrderLine = {
  productId: string;
  planId?: string;
  quantity?: number;
  unitPrice: bigint;
  config?: Record<string, unknown>;
};

export async function createOrderIdempotent(input: {
  userId?: string;
  source: OrderSource;
  currency: string;
  lines: CreateOrderLine[];
  idempotencyKey?: string;
  partnerId?: string;
  partnerExternalId?: string;
}) {
  if (!(await isModuleEnabled("store"))) {
    throw new Error("module disabled");
  }
  await assertShopAcceptsOrders();
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }

  if (input.idempotencyKey) {
    const existing = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (existing[0]) {
      return { order: existing[0], created: false };
    }
  }

  if (input.partnerId && input.partnerExternalId) {
    const dup = await db
      .select()
      .from(shopOrders)
      .where(
        and(
          eq(shopOrders.partnerId, input.partnerId),
          eq(shopOrders.partnerExternalId, input.partnerExternalId)
        )
      )
      .limit(1);
    if (dup[0]) {
      return { order: dup[0], created: false };
    }
  }

  let total = BigInt(0);
  for (const line of input.lines) {
    const qty = line.quantity ?? 1;
    total += line.unitPrice * BigInt(qty);
  }

  for (const line of input.lines) {
    await assertUserMayPurchaseProduct(input.userId, line.productId);
  }

  return db.transaction(async (tx) => {
    for (const line of input.lines) {
      const qty = line.quantity ?? 1;
      const cap = await tx
        .update(shopProducts)
        .set({
          digitalSold: sql`${shopProducts.digitalSold} + ${qty}`,
        })
        .where(
          and(
            eq(shopProducts.id, line.productId),
            sql`(${shopProducts.digitalCapacity} IS NULL OR ${shopProducts.digitalSold} + ${qty} <= ${shopProducts.digitalCapacity})`
          )
        )
        .returning({ id: shopProducts.id });
      if (cap.length === 0) {
        throw new Error("capacity_exhausted");
      }
    }

    const [order] = await tx
      .insert(shopOrders)
      .values({
        userId: input.userId,
        source: input.source,
        status: "pending_payment",
        currency: input.currency,
        totalAmount: total,
        idempotencyKey: input.idempotencyKey,
        partnerId: input.partnerId,
        partnerExternalId: input.partnerExternalId,
      })
      .returning();

    for (const line of input.lines) {
      const qty = line.quantity ?? 1;
      const lineTotal = line.unitPrice * BigInt(qty);
      await tx.insert(shopOrderItems).values({
        orderId: order.id,
        productId: line.productId,
        planId: line.planId,
        quantity: qty,
        unitPrice: line.unitPrice,
        lineTotal,
        configJson: line.config ?? {},
      });
    }

    return { order, created: true };
  });
}

export async function markOrderPaidIdempotent(orderId: string, paymentId: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const rows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = rows[0];
  if (!order) throw new Error("order not found");
  if (order.status === "paid" || order.status === "completed" || order.status === "fulfillment") {
    return { order, duplicate: true };
  }
  const [updated] = await db
    .update(shopOrders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(eq(shopOrders.id, orderId))
    .returning();
  return { order: updated, duplicate: false };
}