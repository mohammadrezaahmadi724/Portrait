import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopEntitlementDefinitions,
  shopEntitlementUsage,
  shopUserEntitlements,
} from "../../db/schema";

export async function listActiveEntitlements(userId: string, now = new Date()) {
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      grant: shopUserEntitlements,
      definition: shopEntitlementDefinitions,
    })
    .from(shopUserEntitlements)
    .innerJoin(
      shopEntitlementDefinitions,
      eq(shopEntitlementDefinitions.id, shopUserEntitlements.definitionId)
    )
    .where(
      and(
        eq(shopUserEntitlements.userId, userId),
        or(
          isNull(shopUserEntitlements.validUntil),
          gt(shopUserEntitlements.validUntil, now)
        )
      )
    );
}

/** Atomic quota decrement; returns false if insufficient */
export async function consumeEntitlementQuota(
  userEntitlementId: string,
  delta = 1
): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  const rows = await db
    .update(shopUserEntitlements)
    .set({
      quotaRemaining: sql`${shopUserEntitlements.quotaRemaining} - ${delta}`,
    })
    .where(
      and(
        eq(shopUserEntitlements.id, userEntitlementId),
        sql`${shopUserEntitlements.quotaRemaining} IS NULL OR ${shopUserEntitlements.quotaRemaining} >= ${delta}`
      )
    )
    .returning({ id: shopUserEntitlements.id, quotaRemaining: shopUserEntitlements.quotaRemaining });
  if (!rows[0]) return false;
  await db.insert(shopEntitlementUsage).values({
    userEntitlementId,
    delta: -delta,
    note: "consume",
  });
  return true;
}