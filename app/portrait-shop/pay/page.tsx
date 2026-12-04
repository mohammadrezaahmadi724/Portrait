import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { shopOrders } from "../../../db/schema";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../lib/modules/registry";
import { notFound } from "next/navigation";
import { payOrRedirect } from "../../../lib/checkout/website-checkout";

export default async function PayOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  if (!(await isModuleEnabled("store"))) notFound();
  const { orderId } = await searchParams;
  if (!orderId) notFound();
  const user = await getPanelUser();
  if (!user) {
    redirect(`/panel/login?next=/portrait-shop/pay?orderId=${encodeURIComponent(orderId)}`);
  }
  const db = getDb();
  if (!db) notFound();
  const rows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = rows[0];
  if (!order || order.userId !== user.id) notFound();
  await payOrRedirect(user.id, order.id, order.totalAmount, "zarinpal");
  return null;
}