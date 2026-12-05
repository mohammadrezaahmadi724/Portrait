"use server";

import { eq } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { shopOrders } from "../../../db/schema";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { payOrRedirect } from "../../../lib/checkout/website-checkout";
import { OrderEngineError } from "../../../lib/store/order-errors";

export async function continueUpgradeCheckout(formData: FormData) {
  const user = await getPanelUser();
  if (!user) throw new OrderEngineError("forbidden", "login required", 403);
  const orderId = String(formData.get("orderId") ?? "");
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order || order.userId !== user.id) {
    throw new OrderEngineError("forbidden", "order not owned", 403);
  }
  await payOrRedirect(user.id, orderId, order.totalAmount, "zarinpal");
}