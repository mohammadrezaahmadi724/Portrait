import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopWalletLedger, shopWallets } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export async function getOrCreateWallet(userId: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const existing = await db
    .select()
    .from(shopWallets)
    .where(eq(shopWallets.userId, userId))
    .limit(1);
  if (existing[0]) return existing[0];
  const [created] = await db
    .insert(shopWallets)
    .values({ userId, balanceRial: BigInt(0) })
    .returning();
  return created;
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
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");

  return db.transaction(async (tx) => {
    const [wallet] = await tx
      .select()
      .from(shopWallets)
      .where(eq(shopWallets.userId, input.userId))
      .limit(1);
    let balance = wallet?.balanceRial ?? BigInt(0);
    if (!wallet) {
      await tx.insert(shopWallets).values({
        userId: input.userId,
        balanceRial: BigInt(0),
      });
    }
    balance += input.amountRial;
    if (balance < BigInt(0)) {
      throw new Error("موجودی کیف پول کافی نیست");
    }
    await tx
      .update(shopWallets)
      .set({ balanceRial: balance, updatedAt: new Date() })
      .where(eq(shopWallets.userId, input.userId));
    const [row] = await tx
      .insert(shopWalletLedger)
      .values({
        userId: input.userId,
        amountRial: input.amountRial,
        balanceAfter: balance,
        kind: input.kind,
        referenceId: input.referenceId,
        note: input.note,
        createdBy: input.createdBy,
      })
      .returning();
    return row;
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