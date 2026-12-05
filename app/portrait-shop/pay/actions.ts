"use server";

import { payOrRedirect } from "../../../lib/checkout/website-checkout";
import { OrderEngineError } from "../../../lib/store/order-errors";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { getDb } from "../../../db/client";
import { shopOrders } from "../../../db/schema";
import { eq } from "drizzle-orm";
import { isModuleEnabled } from "../../../lib/modules/registry";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function startZarinpalPay(formData: FormData) {
  if (!(await isModuleEnabled("store"))) {
    throw new OrderEngineError("module_disabled", "store disabled", 404);
  }
  const user = await getPanelUser();
  if (!user) {
    throw new OrderEngineError("login_required", "login required", 401);
  }
  const orderId = String(formData.get("orderId") ?? "").trim();
  if (!UUID_RE.test(orderId)) {
    throw new OrderEngineError("not_found", "order not found", 404);
  }
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const rows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = rows[0];
  if (!order || order.userId !== user.id) {
    throw new OrderEngineError("not_found", "order not found", 404);
  }
  await payOrRedirect(user.id, order.id, order.totalAmount, "zarinpal");
}