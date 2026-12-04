import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders, shopWalletLedger, shopWallets } from "../../db/schema";
import { enqueuePostPaymentJobs } from "../jobs/post-payment";
import { OrderEngineError } from "../store/order-errors";
import { isModuleEnabled } from "../modules/registry";

export async function payOrderWithWalletAndMark(orderId: string, userId: string) {
  if (!(await isModuleEnabled("wallet"))) {
    throw new OrderEngineError("module_disabled", "wallet disabled", 403);
  }
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "no db", 503);
  }

  await db.transaction(async (tx) => {
    const orders = await tx
      .select()
      .from(shopOrders)
      .where(and(eq(shopOrders.id, orderId), eq(shopOrders.userId, userId)))
      .limit(1);
    const order = orders[0];
    if (!order) {
      throw new OrderEngineError("order_not_found", "order not found", 404);
    }
    if (order.status !== "pending_payment") {
      throw new OrderEngineError("invalid_order_state", "not pending payment", 409);
    }

    await tx
      .insert(shopWallets)
      .values({ userId, balanceRial: sql`0` })
      .onConflictDoNothing();

    const dup = await tx
      .select()
      .from(shopWalletLedger)
      .where(
        and(
          eq(shopWalletLedger.kind, "order_payment"),
          eq(shopWalletLedger.referenceId, orderId)
        )
      )
      .limit(1);
    if (dup[0]) {
      throw new OrderEngineError("duplicate_payment", "already paid", 409);
    }

    const delta = -order.totalAmount;
    const updated = await tx.execute(sql`
      UPDATE shop_wallets
      SET balance_rial = balance_rial + ${delta},
          updated_at = NOW()
      WHERE user_id = ${userId}
        AND balance_rial + ${delta} >= 0
      RETURNING balance_rial
    `);
    const row = (updated as unknown as { balance_rial: string }[])[0];
    if (!row) {
      throw new OrderEngineError("insufficient_wallet", "موجودی کیف پول کافی نیست", 402);
    }
    await tx.insert(shopWalletLedger).values({
      userId,
      amountRial: delta,
      balanceAfter: BigInt(row.balance_rial),
      kind: "order_payment",
      referenceId: orderId,
      note: "پرداخت سفارش",
    });

    const [paid] = await tx
      .update(shopOrders)
      .set({ status: "paid", updatedAt: new Date() })
      .where(
        and(eq(shopOrders.id, orderId), eq(shopOrders.status, "pending_payment"))
      )
      .returning();
    if (!paid) {
      throw new OrderEngineError("invalid_order_state", "not pending payment", 409);
    }
  });

  await enqueuePostPaymentJobs(orderId);
  return { orderId };
}