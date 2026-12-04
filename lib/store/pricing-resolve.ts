import { and, desc, eq, lte } from "drizzle-orm";
import { shopPlans, shopProducts, usdExchangeRates } from "../../db/schema";
import type { PortraitDbTx } from "../../db/client";
import { OrderEngineError } from "./order-errors";
import { usdToIrrRounded } from "../money/decimal-rial";

export type ResolvedLine = {
  productId: string;
  planId?: string;
  quantity: number;
  unitPriceIrr: bigint;
  lineTotalIrr: bigint;
  config: Record<string, unknown>;
};

async function latestFxRateIrr(tx: PortraitDbTx) {
  const now = new Date();
  const rateRows = await tx
    .select()
    .from(usdExchangeRates)
    .where(lte(usdExchangeRates.effectiveAt, now))
    .orderBy(desc(usdExchangeRates.effectiveAt))
    .limit(1);
  return rateRows[0] ?? null;
}

function planUsdString(plan: typeof shopPlans.$inferSelect): string | null {
  if (plan.priceUsdAmount != null && String(plan.priceUsdAmount).trim() !== "") {
    return String(plan.priceUsdAmount);
  }
  if (plan.currency !== "USD") return null;
  return String(plan.priceAmount);
}

export async function resolveOrderLine(
  tx: PortraitDbTx,
  input: {
    productId: string;
    planId?: string;
    quantity?: number;
    config?: Record<string, unknown>;
  }
): Promise<ResolvedLine> {
  const qty = input.quantity ?? 1;
  if (qty < 1) {
    throw new OrderEngineError("invalid_quantity", "quantity invalid", 400);
  }
  const products = await tx
    .select()
    .from(shopProducts)
    .where(eq(shopProducts.id, input.productId))
    .limit(1);
  const product = products[0];
  if (!product || !product.enabled) {
    throw new OrderEngineError("product_unavailable", "product not available", 404);
  }
  let plan = null as (typeof shopPlans.$inferSelect) | null;
  if (input.planId) {
    const plans = await tx
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, input.planId))
      .limit(1);
    plan = plans[0] ?? null;
    if (!plan || !plan.enabled || plan.productId !== product.id) {
      throw new OrderEngineError("invalid_plan", "plan invalid", 400);
    }
  }
  let unitIrr: bigint;
  const fx: Record<string, unknown> = {};
  const pricingCurrency = plan?.currency ?? product.currency;
  if (plan) {
    if (plan.currency === "USD") {
      const rate = await latestFxRateIrr(tx);
      if (!rate) {
        throw new OrderEngineError("no_fx_rate", "usd rate missing", 503);
      }
      const usd = planUsdString(plan);
      if (!usd) {
        throw new OrderEngineError("invalid_price", "usd plan price missing", 503);
      }
      unitIrr = usdToIrrRounded(usd, String(rate.rateIrrPerUsd));
      fx.pricingCurrency = "USD";
      fx.pricingUsdAmount = usd;
      fx.pricingFxRateIrrPerUsd = rate.rateIrrPerUsd;
    } else {
      unitIrr = plan.priceAmount;
      fx.pricingCurrency = "IRR";
    }
  } else if (product.currency === "USD") {
    const rate = await latestFxRateIrr(tx);
    if (!rate) {
      throw new OrderEngineError("no_fx_rate", "usd rate missing", 503);
    }
    if (product.priceUsdStored == null) {
      throw new OrderEngineError("invalid_price", "usd product price missing", 503);
    }
    const usd = String(product.priceUsdStored);
    unitIrr = usdToIrrRounded(usd, String(rate.rateIrrPerUsd));
    fx.pricingCurrency = "USD";
    fx.pricingUsdAmount = usd;
    fx.pricingFxRateIrrPerUsd = rate.rateIrrPerUsd;
  } else {
    unitIrr = product.priceAmount;
    fx.pricingCurrency = pricingCurrency;
  }
  if (unitIrr <= BigInt(0)) {
    throw new OrderEngineError("invalid_price", "price must be positive", 400);
  }
  const lineTotal = unitIrr * BigInt(qty);
  return {
    productId: product.id,
    planId: plan?.id,
    quantity: qty,
    unitPriceIrr: unitIrr,
    lineTotalIrr: lineTotal,
    config: {
      ...(input.config ?? {}),
      productType: product.productType,
      accountDeliveryType: plan?.accountDeliveryType,
      ...fx,
    },
  };
}