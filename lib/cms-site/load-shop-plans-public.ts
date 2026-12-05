import { asc, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopPlans } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export type PublicShopPlan = {
  id: string;
  name: string;
  durationDays: number | null;
  priceAmount: bigint;
  currency: string;
  sortOrder: number;
};

export async function loadPublicShopPlans(): Promise<PublicShopPlan[]> {
  if (!(await isModuleEnabled("store"))) return [];
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: shopPlans.id,
      name: shopPlans.name,
      durationDays: shopPlans.durationDays,
      priceAmount: shopPlans.priceAmount,
      currency: shopPlans.currency,
      sortOrder: shopPlans.sortOrder,
    })
    .from(shopPlans)
    .where(eq(shopPlans.enabled, true))
    .orderBy(asc(shopPlans.sortOrder));
  return rows;
}

export function formatPublicPlanPrice(plan: PublicShopPlan): string {
  if (plan.currency === "IRR") {
    return `${new Intl.NumberFormat("fa-IR").format(plan.priceAmount)} ریال`;
  }
  return `${plan.priceAmount.toString()} ${plan.currency}`;
}