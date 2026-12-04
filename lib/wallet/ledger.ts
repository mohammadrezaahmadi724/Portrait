import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopWalletLedger, shopWallets } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { OrderEngineError } from "../store/order-errors";
import { isPgUniqueViolation } from "../db/pg-errors";

export async function ensureWalletRow(userId: string) {
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  await db
    .insert(shopWallets)
    .values({ userId, balanceRial: sql`0` })
    .onConflictDoNothing();
}

export async function applyWalletDelta(input: {
  userId: string;
  amountRial: bigint;
  kind: string;
  referenceId?: string;
  note?: string;
  createdBy?: string;
}) {
  if (!(await isModuleEnabled("wallet"))) {
    throw new OrderEngineError("module_disabled", "wallet module disabled", 403);
  }
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  }

  return db.transaction(async (tx) => {
    await tx
      .insert(shopWallets)
      .values({ userId: input.userId, balanceRial: sql`0` })
      .onConflictDoNothing();

    if (input.referenceId) {
      const dup = await tx
        .select()
        .from(shopWalletLedger)
        .where(
          and(
            eq(shopWalletLedger.kind, input.kind),
            eq(shopWalletLedger.referenceId, input.referenceId)
          )
        )
        .limit(1);
      if (dup[0]) {
        return dup[0];
      }
    }

    const updated = await tx.execute(sql`
      UPDATE shop_wallets
      SET balance_rial = balance_rial + ${input.amountRial},
          updated_at = NOW()
      WHERE user_id = ${input.userId}
        AND balance_rial + ${input.amountRial} >= 0
      RETURNING user_id, balance_rial
    `);
    const row = (updated as unknown as { user_id: string; balance_rial: string }[])[0];
    if (!row) {
      throw new OrderEngineError("insufficient_wallet", "موجودی کیف پول کافی نیست", 402);
    }
    const balanceAfter = BigInt(row.balance_rial);
    try {
      const [ledger] = await tx
        .insert(shopWalletLedger)
        .values({
          userId: input.userId,
          amountRial: input.amountRial,
          balanceAfter,
          kind: input.kind,
          referenceId: input.referenceId,
          note: input.note,
          createdBy: input.createdBy,
        })
        .returning();
      return ledger;
    } catch (e) {
      if (isPgUniqueViolation(e) && input.referenceId) {
        const dup = await tx
          .select()
          .from(shopWalletLedger)
          .where(
            and(
              eq(shopWalletLedger.kind, input.kind),
              eq(shopWalletLedger.referenceId, input.referenceId)
            )
          )
          .limit(1);
        if (dup[0]) {
          throw new OrderEngineError("duplicate_payment", "duplicate wallet entry", 409);
        }
      }
      throw e;
    }
  });
}

export async function payOrderFromWallet(input: {
  userId: string;
  orderId: string;
  amountRial: bigint;
}) {
  return applyWalletDelta({
    userId: input.userId,
    amountRial: -input.amountRial,
    kind: "order_payment",
    referenceId: input.orderId,
    note: "پرداخت سفارش",
  });
}