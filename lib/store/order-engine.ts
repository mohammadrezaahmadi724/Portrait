import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopProducts,
} from "../../db/schema";
import type { OrderSource } from "./constants";
import { assertShopAcceptsOrdersInTx } from "./shop-sales";
import { assertUserMayPurchaseProduct } from "./purchase-gate";
import { isModuleEnabled } from "../modules/registry";
import { OrderEngineError } from "./order-errors";
import { resolveOrderLine } from "./pricing-resolve";
import { isPgUniqueViolation } from "../db/pg-errors";
import { resolveOrderPartnerKey } from "./partner-key";

export type CreateOrderLineInput = {
  productId: string;
  planId?: string;
  quantity?: number;
  config?: Record<string, unknown>;
};

export async function findIdempotentOrder(input: {
  source: OrderSource;
  partnerKey: string;
  idempotencyKey?: string;
}) {
  if (!input.idempotencyKey) return null;
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(shopOrders)
    .where(
      and(
        eq(shopOrders.source, input.source),
        eq(shopOrders.partnerKey, input.partnerKey),
        eq(shopOrders.idempotencyKey, input.idempotencyKey)
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

async function fetchOrderAfterUniqueViolation(input: {
  source: OrderSource;
  partnerKey: string;
  idempotencyKey?: string;
}) {
  const existing = await findIdempotentOrder(input);
  if (existing) {
    return { order: existing, created: false as const };
  }
  throw new OrderEngineError("idempotency_conflict", "order idempotency conflict", 409);
}

export async function createOrderIdempotent(input: {
  userId?: string;
  source: OrderSource;
  lines?: CreateOrderLineInput[];
  walletTopupRial?: bigint;
  idempotencyKey?: string;
  partnerId?: string;
  partnerExternalId?: string;
}) {
  if (!(await isModuleEnabled("store"))) {
    throw new OrderEngineError("module_disabled", "store module disabled", 403);
  }
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  }

  const partnerKey = resolveOrderPartnerKey(input.partnerId);

  const existingIdem = await findIdempotentOrder({
    source: input.source,
    partnerKey,
    idempotencyKey: input.idempotencyKey,
  });
  if (existingIdem) {
    if (input.userId && existingIdem.userId && existingIdem.userId !== input.userId) {
      throw new OrderEngineError("forbidden", "idempotency key belongs to another user", 409);
    }
    return { order: existingIdem, created: false };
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
      if (input.userId && dup[0].userId && dup[0].userId !== input.userId) {
        throw new OrderEngineError("forbidden", "partner order belongs to another user", 409);
      }
      return { order: dup[0], created: false };
    }
  }

  if (input.walletTopupRial != null) {
    throw new OrderEngineError("invalid", "use wallet topup order path", 400);
  }

  const lines = input.lines ?? [];
  if (lines.length === 0) {
    throw new OrderEngineError("invalid", "no lines", 400);
  }

  for (const line of lines) {
    await assertUserMayPurchaseProduct(input.userId, line.productId, line.config);
  }

  try {
    return await db.transaction(async (tx) => {
      await assertShopAcceptsOrdersInTx(tx);

      const resolved = [];
      for (const line of lines) {
        resolved.push(await resolveOrderLine(tx, line));
      }
      let total = BigInt(0);
      let pricingUsdTotal = 0;
      let fxRate: string | null = null;
      for (const r of resolved) {
        total += r.lineTotalIrr;
        if (r.config.pricingUsdAmount != null) {
          pricingUsdTotal += Number(r.config.pricingUsdAmount) * r.quantity;
        }
        if (r.config.pricingFxRateIrrPerUsd != null && !fxRate) {
          fxRate = String(r.config.pricingFxRateIrrPerUsd);
        }
      }

      if (total <= BigInt(0)) {
        throw new OrderEngineError("invalid_price", "order total must be positive", 400);
      }

      for (const r of resolved) {
        const cap = await tx
          .update(shopProducts)
          .set({
            digitalSold: sql`${shopProducts.digitalSold} + ${r.quantity}`,
          })
          .where(
            and(
              eq(shopProducts.id, r.productId),
              sql`(${shopProducts.digitalCapacity} IS NULL OR ${shopProducts.digitalSold} + ${r.quantity} <= ${shopProducts.digitalCapacity})`
            )
          )
          .returning({ id: shopProducts.id });
        if (cap.length === 0) {
          throw new OrderEngineError("capacity_exhausted", "capacity exhausted", 409);
        }
      }

      const [order] = await tx
        .insert(shopOrders)
        .values({
          userId: input.userId,
          source: input.source,
          status: "pending_payment",
          currency: "IRR",
          totalAmount: total,
          idempotencyKey: input.idempotencyKey,
          partnerKey,
          partnerId: input.partnerId,
          partnerExternalId: input.partnerExternalId,
          pricingUsdTotal: pricingUsdTotal > 0 ? String(pricingUsdTotal) : null,
          pricingFxRateIrrPerUsd: fxRate,
        })
        .returning();

      for (const r of resolved) {
        await tx.insert(shopOrderItems).values({
          orderId: order.id,
          productId: r.productId,
          planId: r.planId,
          quantity: r.quantity,
          unitPrice: r.unitPriceIrr,
          lineTotal: r.lineTotalIrr,
          configJson: r.config,
        });
      }

      return { order, created: true };
    });
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return fetchOrderAfterUniqueViolation({
        source: input.source,
        partnerKey,
        idempotencyKey: input.idempotencyKey,
      });
    }
    throw e;
  }
}

export async function markOrderPaidIdempotent(orderId: string, _paymentId: string) {
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  }
  const [updated] = await db
    .update(shopOrders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(
      and(eq(shopOrders.id, orderId), eq(shopOrders.status, "pending_payment"))
    )
    .returning();
  if (!updated) {
    const rows = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, orderId))
      .limit(1);
    const order = rows[0];
    if (!order) {
      throw new OrderEngineError("order_not_found", "order not found", 404);
    }
    if (
      order.status === "paid" ||
      order.status === "completed" ||
      order.status === "fulfillment"
    ) {
      return { order, duplicate: true };
    }
    throw new OrderEngineError("invalid_order_state", "order not payable", 409);
  }
  return { order: updated, duplicate: false };
}