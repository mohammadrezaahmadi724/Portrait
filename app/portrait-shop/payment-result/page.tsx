import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { shopOrders, shopPayments } from "../../../db/schema";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../lib/modules/registry";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  if (!(await isModuleEnabled("store"))) {
    notFound();
  }
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login?next=/portrait-shop");
  }
  const sp = await searchParams;
  const orderId = sp.orderId?.trim();
  if (!orderId) {
    notFound();
  }
  const db = getDb();
  if (!db) notFound();
  const rows = await db
    .select()
    .from(shopOrders)
    .where(and(eq(shopOrders.id, orderId), eq(shopOrders.userId, user.id)))
    .limit(1);
  const order = rows[0];
  if (!order) {
    notFound();
  }
  const pays = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.orderId, orderId))
    .limit(1);
  const payment = pays[0];

  return (
    <>
      <h1 style={{ marginTop: 0 }}>نتیجه پرداخت</h1>
      <p className="shop-muted">شناسه سفارش: {order.id}</p>
      <p>
        وضعیت سفارش: <strong>{order.status}</strong>
      </p>
      {payment && (
        <p>
          وضعیت پرداخت درگاه: {payment.status}
          {payment.refId ? ` — ref: ${payment.refId}` : ""}
        </p>
      )}
    </>
  );
}