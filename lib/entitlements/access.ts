import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopEntitlementDefinitions,
  shopEntitlementUsage,
  shopUserEntitlements,
} from "../../db/schema";

const activeWhere = (userId: string, now: Date) =>
  and(
    eq(shopUserEntitlements.userId, userId),
    or(
      isNull(shopUserEntitlements.validUntil),
      gt(shopUserEntitlements.validUntil, now)
    )
  );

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
    .where(activeWhere(userId, now));
}

/** Atomic quota decrement + usage row in one transaction */
export async function consumeEntitlementQuota(
  userEntitlementId: string,
  delta = 1
): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  return db.transaction(async (tx) => {
    const now = new Date();
    const rows = await tx
      .update(shopUserEntitlements)
      .set({
        quotaRemaining: sql`${shopUserEntitlements.quotaRemaining} - ${delta}`,
      })
      .where(
        and(
          eq(shopUserEntitlements.id, userEntitlementId),
          or(
            isNull(shopUserEntitlements.validUntil),
            gt(shopUserEntitlements.validUntil, now)
          ),
          sql`(${shopUserEntitlements.quotaRemaining} IS NULL OR ${shopUserEntitlements.quotaRemaining} >= ${delta})`
        )
      )
      .returning({
        id: shopUserEntitlements.id,
        quotaRemaining: shopUserEntitlements.quotaRemaining,
      });
    if (!rows[0]) return false;
    await tx.insert(shopEntitlementUsage).values({
      userEntitlementId,
      delta: -delta,
      note: "consume",
    });
    return true;
  });
}

/** Example SQL shape for tests (report): */
export const ENTITLEMENT_CONSUME_WHERE_SQL = `(
  shop_user_entitlements.quota_remaining IS NULL
  OR shop_user_entitlements.quota_remaining >= $delta
) AND (
  shop_user_entitlements.valid_until IS NULL
  OR shop_user_entitlements.valid_until > NOW()
)`;