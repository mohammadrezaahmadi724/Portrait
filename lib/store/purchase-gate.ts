import { and, eq, gt } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopProducts, shopSubscriptions } from "../../db/schema";
import { OrderEngineError } from "./order-errors";

export async function assertUserMayPurchaseProduct(
  userId: string | undefined,
  productId: string,
  config?: Record<string, unknown>
) {
  const db = getDb();
  if (!db) return;

  if (config?.renewSubscriptionId) {
    if (!userId) {
      throw new OrderEngineError("login_required", "login required", 401);
    }
    const renewId = String(config.renewSubscriptionId);
    const subs = await db
      .select()
      .from(shopSubscriptions)
      .where(
        and(
          eq(shopSubscriptions.id, renewId),
          eq(shopSubscriptions.userId, userId)
        )
      )
      .limit(1);
    if (!subs[0]) {
      throw new OrderEngineError("forbidden", "subscription not owned", 403);
    }
    if (subs[0].productId !== productId) {
      throw new OrderEngineError("invalid", "renew product mismatch", 400);
    }
  }

  if (config?.upgradeSubscriptionId) {
    if (!userId) {
      throw new OrderEngineError("login_required", "login required", 401);
    }
    const upgradeId = String(config.upgradeSubscriptionId);
    const subs = await db
      .select()
      .from(shopSubscriptions)
      .where(
        and(
          eq(shopSubscriptions.id, upgradeId),
          eq(shopSubscriptions.userId, userId)
        )
      )
      .limit(1);
    if (!subs[0]) {
      throw new OrderEngineError("forbidden", "subscription not owned", 403);
    }
    if (!config.targetPlanId) {
      throw new OrderEngineError("invalid", "targetPlanId required", 400);
    }
    const { shopPlans } = await import("../../db/schema");
    const plans = await db
      .select()
      .from(shopPlans)
      .where(eq(shopPlans.id, String(config.targetPlanId)))
      .limit(1);
    if (!plans[0] || plans[0].productId !== subs[0].productId) {
      throw new OrderEngineError("invalid_plan", "upgrade plan wrong product", 400);
    }
  }

  const rows = await db
    .select({ requires: shopProducts.requiresSubscriptionProductId })
    .from(shopProducts)
    .where(eq(shopProducts.id, productId))
    .limit(1);
  const required = rows[0]?.requires;
  if (!required) return;
  if (!userId) {
    throw new OrderEngineError("login_required", "login required for this product", 401);
  }
  const subs = await db
    .select()
    .from(shopSubscriptions)
    .where(
      and(
        eq(shopSubscriptions.userId, userId),
        eq(shopSubscriptions.productId, required),
        eq(shopSubscriptions.status, "active"),
        gt(shopSubscriptions.endsAt, new Date())
      )
    )
    .limit(1);
  if (!subs[0]) {
    throw new OrderEngineError("subscription_required", "subscription required", 403);
  }
}