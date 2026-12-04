import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopFulfillments,
  shopOrderItems,
  shopProducts,
  shopDownloadAssets,
} from "../../db/schema";

export async function createFulfillmentForOrderItem(orderItemId: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const rows = await db
    .select({ item: shopOrderItems, product: shopProducts })
    .from(shopOrderItems)
    .innerJoin(shopProducts, eq(shopProducts.id, shopOrderItems.productId))
    .where(eq(shopOrderItems.id, orderItemId))
    .limit(1);
  const row = rows[0];
  if (!row) throw new Error("item not found");
  const { product } = row;
  const manualTypes = ["sim_card", "gift_card", "virtual_number"];
  if (product.productType === "downloadable") {
    await db.insert(shopFulfillments).values({
      orderItemId,
      mode: "automatic",
      status: "completed",
      completedAt: new Date(),
      payload: { kind: "download" },
    });
    return;
  }
  if (manualTypes.includes(product.productType)) {
    await db.insert(shopFulfillments).values({
      orderItemId,
      mode: "staff_manual",
      status: "pending",
      payload: { delivery: "نیازمند بررسی" },
    });
    return;
  }
  const delivery = row.item.configJson as { buyerEmail?: string };
  await db.insert(shopFulfillments).values({
    orderItemId,
    mode: "staff_manual",
    status: "pending",
    buyerEmail: delivery?.buyerEmail,
    payload: {
      accountDelivery: product.productType.includes("account")
        ? "prebuilt_or_email"
        : "generic",
    },
  });
}

export async function autoDeliverDownload(orderItemId: string, userId: string) {
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.id, orderItemId))
    .limit(1);
  const item = rows[0];
  if (!item?.productId) return null;
  const assets = await db
    .select()
    .from(shopDownloadAssets)
    .where(eq(shopDownloadAssets.productId, item.productId))
    .limit(1);
  return assets[0] ?? null;
}