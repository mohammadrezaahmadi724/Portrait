import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { serviceRequests } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerRequestsPage() {
  const user = await guardCustomerPortal("request_engine");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(serviceRequests)
      .where(eq(serviceRequests.userId, user.id))
      .orderBy(desc(serviceRequests.createdAt))
      .limit(30));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پیگیری درخواست‌ها</h2>
      <p className="panel-muted">
        <a href="/portrait-shop/requests/project">درخواست پروژه جدید</a>
      </p>
      {!rows?.length && <p className="panel-muted">درخواستی ثبت نشده است.</p>}
      {rows?.map((r) => (
        <div key={r.id} className="panel-card">
          <strong>{r.title}</strong>
          <p className="panel-muted">{r.requestType} — {r.status}</p>
        </div>
      ))}
    </>
  );
}