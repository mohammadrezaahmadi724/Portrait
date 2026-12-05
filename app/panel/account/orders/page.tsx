import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopOrders } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerOrdersPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.userId, user.id))
      .orderBy(desc(shopOrders.createdAt))
      .limit(50));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>سفارش‌ها</h2>
      {!rows?.length && <p className="panel-muted">سفارشی ثبت نشده است.</p>}
      {rows?.map((o) => (
        <div key={o.id} className="panel-card">
          <strong>
            <Link href={`/panel/account/orders/${o.id}`}>{o.id}</Link>
          </strong>
          <p className="panel-muted">
            {o.status} — {o.totalAmount.toString()} {o.currency}
          </p>
        </div>
      ))}
    </>
  );
}