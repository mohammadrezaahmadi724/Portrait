"use server";

import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopPlans, shopSubscriptions } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { checkoutFromWebsite } from "../../../../lib/checkout/website-checkout";

export async function startRenewCheckout(formData: FormData) {
  const user = await guardCustomerPortal("customer_portal");
  const subscriptionId = String(formData.get("subscriptionId"));
  const nonce = String(formData.get("checkoutNonce") ?? "").trim();
  if (!nonce) throw new Error("checkout nonce required");
  const db = getDb();
  if (!db) throw new Error("no db");
  const sub = await db
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  if (!sub[0] || sub[0].userId !== user.id) throw new Error("forbidden");
  const productId = sub[0].productId;
  await checkoutFromWebsite({
    productId,
    planId: sub[0].planId ?? undefined,
    paymentMethod: String(formData.get("paymentMethod") ?? "zarinpal") as
      | "zarinpal"
      | "wallet",
    checkoutNonce: nonce,
    renewSubscriptionId: subscriptionId,
  });
}

export async function startUpgradeCheckout(formData: FormData) {
  const user = await guardCustomerPortal("customer_portal");
  const subscriptionId = String(formData.get("subscriptionId"));
  const targetPlanId = String(formData.get("targetPlanId"));
  const nonce = String(formData.get("checkoutNonce") ?? "").trim();
  if (!nonce) throw new Error("checkout nonce required");
  const db = getDb();
  if (!db) throw new Error("no db");
  const sub = await db
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  if (!sub[0] || sub[0].userId !== user.id) throw new Error("forbidden");
  const plan = await db
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.id, targetPlanId))
    .limit(1);
  if (!plan[0] || plan[0].productId !== sub[0].productId) {
    throw new Error("invalid plan");
  }
  await checkoutFromWebsite({
    productId: sub[0].productId,
    planId: targetPlanId,
    paymentMethod: String(formData.get("paymentMethod") ?? "zarinpal") as
      | "zarinpal"
      | "wallet",
    checkoutNonce: nonce,
    upgradeSubscriptionId: subscriptionId,
    targetPlanId,
  });
}

export async function listUpgradePlans(productId: string) {
  const db = getDb();
  if (!db) return [];
  return db.select().from(shopPlans).where(eq(shopPlans.productId, productId));
}