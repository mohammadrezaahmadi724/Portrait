export type PriceFetchResult =
  | { ok: true; valueUsd?: number; valueIrr?: number }
  | { ok: false; error: string };

export interface PriceSourceAdapter {
  key: string;
  enabled: boolean;
  fetch(): Promise<PriceFetchResult>;
}

export const manualPriceAdapter: PriceSourceAdapter = {
  key: "manual",
  enabled: true,
  async fetch() {
    return { ok: false, error: "manual entry only" };
  },
};

/** نیازمند بررسی — قالب HTML/API منبع مشخص نیست */
export const disabledAutoPriceAdapter: PriceSourceAdapter = {
  key: "auto_fetch",
  enabled: false,
  async fetch() {
    return { ok: false, error: "نیازمند بررسی" };
  },
};

export async function refreshUsdProductPrices(rateIrrPerUsd: number) {
  const { getDb } = await import("../../db/client");
  const { shopProducts } = await import("../../db/schema");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  if (!db) return { updated: 0 };
  const products = await db
    .select()
    .from(shopProducts)
    .where(eq(shopProducts.currency, "USD"));
  let updated = 0;
  for (const p of products) {
    if (!p.priceUsdStored) continue;
    const usd = Number(p.priceUsdStored);
    const irr = BigInt(Math.round(usd * rateIrrPerUsd));
    await db
      .update(shopProducts)
      .set({ priceIrrComputed: irr, updatedAt: new Date() })
      .where(eq(shopProducts.id, p.id));
    updated += 1;
  }
  return { updated };
}