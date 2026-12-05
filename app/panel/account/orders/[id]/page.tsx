import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "../../../../../db/client";
import {
  shopFulfillments,
  shopOrderItems,
  shopOrders,
  shopPayments,
  shopPlans,
  shopProducts,
} from "../../../../../db/schema";
import { formatTehranFa } from "../../../../../lib/datetime/format-tehran-fa";
import { guardCustomerPortal } from "../../../../../lib/panel/customer-access";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await guardCustomerPortal("customer_portal");
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const db = getDb();
  if (!db) notFound();

  const [order] = await db
    .select()
    .from(shopOrders)
    .where(and(eq(shopOrders.id, id), eq(shopOrders.userId, user.id)));
  if (!order) notFound();

  const items = await db
    .select({
      item: shopOrderItems,
      productTitle: shopProducts.title,
      planTitle: shopPlans.name,
    })
    .from(shopOrderItems)
    .leftJoin(shopProducts, eq(shopProducts.id, shopOrderItems.productId))
    .leftJoin(shopPlans, eq(shopPlans.id, shopOrderItems.planId))
    .where(eq(shopOrderItems.orderId, order.id));

  const payments = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.orderId, order.id));

  const fulfillmentByItem = new Map<string, (typeof shopFulfillments.$inferSelect)[]>();
  for (const row of items) {
    const [f] = await db
      .select()
      .from(shopFulfillments)
      .where(eq(shopFulfillments.orderItemId, row.item.id));
    if (f) fulfillmentByItem.set(row.item.id, [f]);
  }

  return (
    <>
      <p>
        <Link href="/panel/account/orders">← بازگشت به سفارش‌ها</Link>
      </p>
      <article className="order-invoice panel-card" id="order-invoice">
        <h2 style={{ marginTop: 0 }}>فاکتور سفارش</h2>
        <p>
          <strong>شماره:</strong> {order.id}
        </p>
        <p>
          <strong>وضعیت:</strong> {order.status}
        </p>
        <p>
          <strong>ثبت:</strong> {formatTehranFa(order.createdAt)}
        </p>
        {(() => {
          const snap = (order.metadata as { upgradeProration?: Record<string, string> })
            ?.upgradeProration;
          if (!snap?.charge) return null;
          return (
            <section className="panel-muted" style={{ marginTop: "1rem" }}>
              <h3 style={{ marginTop: 0 }}>ارتقای اشتراک</h3>
              <p>قیمت پلن هدف: {snap.targetPrice} ریال</p>
              <p>اعتبار باقی‌مانده دوره: {snap.credit} ریال</p>
              <p>مبلغ قابل پرداخت: {snap.charge} ریال</p>
              {snap.creditExcess && snap.creditExcess !== "0" && (
                <p>مازاد اعتبار (نیازمند تصمیم): {snap.creditExcess} ریال</p>
              )}
              {snap.computedAt && (
                <p>محاسبه: {formatTehranFa(new Date(snap.computedAt))}</p>
              )}
            </section>
          );
        })()}
        {order.pricingFxRateIrrPerUsd && (
          <p className="panel-muted">
            نرخ ثبت‌شده: {order.pricingFxRateIrrPerUsd} ریال/USD — جمع USD:{" "}
            {order.pricingUsdTotal ?? "—"}
          </p>
        )}
        <table style={{ width: "100%", marginTop: "1rem", fontSize: "0.9rem" }}>
          <thead>
            <tr>
              <th align="right">قلم</th>
              <th align="right">تعداد</th>
              <th align="right">قیمت واحد (ریال)</th>
              <th align="right">جمع (ریال)</th>
              <th align="right">تحویل</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const label =
                row.planTitle || row.productTitle || row.item.productId || "—";
              const ff = fulfillmentByItem.get(row.item.id)?.[0];
              return (
                <tr key={row.item.id}>
                  <td>{label}</td>
                  <td>{row.item.quantity}</td>
                  <td>{row.item.unitPrice.toString()}</td>
                  <td>{row.item.lineTotal.toString()}</td>
                  <td>{ff ? `${ff.status} (${ff.mode})` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p style={{ marginTop: "1rem" }}>
          <strong>جمع کل:</strong> {order.totalAmount.toString()} {order.currency}
        </p>
        <h3>پرداخت‌ها</h3>
        {!payments.length && <p className="panel-muted">داده‌ای نیست.</p>}
        <ul style={{ listStyle: "none", padding: 0 }}>
          {payments.map((p) => (
            <li key={p.id} style={{ marginBottom: "0.5rem" }}>
              {p.gateway} — {p.status} — {p.amount.toString()} ریال
              {p.verifiedAt ? ` — تأیید: ${formatTehranFa(p.verifiedAt)}` : ""}
              {p.refId ? ` — ref: ${p.refId}` : ""}
            </li>
          ))}
        </ul>
      </article>
      <p className="panel-muted panel-no-print">برای چاپ فاکتور از Ctrl+P مرورگر استفاده کنید.</p>
      <style>{`
        @media print {
          .panel-no-print, nav, header, footer { display: none !important; }
          .order-invoice { box-shadow: none; border: 1px solid #ccc; }
        }
      `}</style>
    </>
  );
}