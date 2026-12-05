import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopEntitlementDefinitions,
  shopEntitlementUsage,
  shopUserEntitlements,
} from "../../db/schema";

export async function quotaUsageAdminTable() {
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select({
      userId: shopUserEntitlements.userId,
      label: shopEntitlementDefinitions.label,
      quotaRemaining: shopUserEntitlements.quotaRemaining,
    })
    .from(shopUserEntitlements)
    .innerJoin(
      shopEntitlementDefinitions,
      eq(shopEntitlementDefinitions.id, shopUserEntitlements.definitionId)
    )
    .limit(100);
  if (!rows.length) return { rows: [], usageRows: [] };
  const usageRows = await db.select().from(shopEntitlementUsage).limit(100);
  return { rows, usageRows };
}