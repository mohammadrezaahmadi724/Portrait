"use server";

import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { shopOrders } from "../../../db/schema";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { payOrRedirect } from "../../../lib/checkout/website-checkout";
import { OrderEngineError } from "../../../lib/store/order-errors";
import { isModuleEnabled } from "../../../lib/modules/registry";

export async function continueUpgradeCheckout(formData: FormData) {
  if (!(await isModuleEnabled("store"))) {
    throw new OrderEngineError("module_disabled", "store disabled", 403);
  }
  const user = await getPanelUser();
  if (!user) throw new OrderEngineError("forbidden", "login required", 403);
  const orderId = String(formData.get("orderId") ?? "");
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const [order] = await db
    .select()
    .from(shopOrders)
    .where(and(eq(shopOrders.id, orderId), eq(shopOrders.userId, user.id)))
    .limit(1);
  if (!order) {
    throw new OrderEngineError("forbidden", "order not owned", 403);
  }
  if (order.status !== "pending_payment") {
    throw new OrderEngineError("invalid_order_state", "order not pending payment", 409);
  }
  await payOrRedirect(user.id, orderId, order.totalAmount, "zarinpal");
}