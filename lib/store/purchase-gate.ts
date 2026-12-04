import { and, eq, gt } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopProducts, shopSubscriptions } from "../../db/schema";

export async function assertUserMayPurchaseProduct(userId: string | undefined, productId: string) {
  const db = getDb();
  if (!db) return;
  const rows = await db
    .select({ requires: shopProducts.requiresSubscriptionProductId })
    .from(shopProducts)
    .where(eq(shopProducts.id, productId))
    .limit(1);
  const required = rows[0]?.requires;
  if (!required) return;
  if (!userId) throw new Error("login required for this product");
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
  if (!subs[0]) throw new Error("subscription required");
}