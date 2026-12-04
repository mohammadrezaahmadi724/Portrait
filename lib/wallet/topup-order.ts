import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { OrderEngineError } from "../store/order-errors";
import { isPgUniqueViolation } from "../db/pg-errors";
import { findIdempotentOrder } from "../store/order-engine";
import { resolveOrderPartnerKey } from "../store/partner-key";

export async function createWalletTopupOrderIdempotent(input: {
  userId: string;
  amountRial: bigint;
  idempotencyKey: string;
}) {
  if (!(await isModuleEnabled("wallet"))) {
    throw new OrderEngineError("module_disabled", "wallet module disabled", 403);
  }
  if (!(await isModuleEnabled("payments"))) {
    throw new OrderEngineError("module_disabled", "payments module disabled", 403);
  }
  if (input.amountRial <= BigInt(0)) {
    throw new OrderEngineError("invalid_amount", "invalid topup amount", 400);
  }
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  }
  const partnerKey = resolveOrderPartnerKey();
  const existing = await findIdempotentOrder({
    source: "website",
    partnerKey,
    idempotencyKey: input.idempotencyKey,
  });
  if (existing) {
    return { order: existing, created: false };
  }
  try {
    const [order] = await db
      .insert(shopOrders)
      .values({
        userId: input.userId,
        source: "website",
        status: "pending_payment",
        currency: "IRR",
        totalAmount: input.amountRial,
        idempotencyKey: input.idempotencyKey,
        partnerKey,
        metadata: { kind: "wallet_topup" },
      })
      .returning();
    return { order, created: true };
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      const dup = await findIdempotentOrder({
        source: "website",
        partnerKey,
        idempotencyKey: input.idempotencyKey,
      });
      if (dup) return { order: dup, created: false };
    }
    throw e;
  }
}

export function walletTopupLimits(): { min?: bigint; max?: bigint; enabled: boolean } {
  const minRaw = process.env.WALLET_TOPUP_MIN_RIAL?.trim();
  const maxRaw = process.env.WALLET_TOPUP_MAX_RIAL?.trim();
  if (!minRaw || !maxRaw) {
    return { enabled: false };
  }
  try {
    const min = BigInt(minRaw);
    const max = BigInt(maxRaw);
    if (min <= BigInt(0) || max < min) {
      return { enabled: false };
    }
    return { min, max, enabled: true };
  } catch {
    return { enabled: false };
  }
}

export function assertTopupAmount(amount: bigint) {
  const limits = walletTopupLimits();
  if (!limits.enabled || limits.min == null || limits.max == null) {
    throw new OrderEngineError(
      "topup_disabled",
      "شارژ کیف پول پیکربندی نشده (WALLET_TOPUP_MIN_RIAL و WALLET_TOPUP_MAX_RIAL)",
      503
    );
  }
  if (amount < limits.min || amount > limits.max) {
    throw new OrderEngineError("invalid_amount", "مبلغ خارج از محدوده مجاز شارژ است", 400);
  }
}