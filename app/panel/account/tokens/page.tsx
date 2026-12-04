import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { userApiTokenRequests } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { requestApiToken } from "./actions";

export default async function CustomerTokensPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(userApiTokenRequests)
      .where(eq(userApiTokenRequests.userId, user.id))
      .orderBy(desc(userApiTokenRequests.createdAt))
      .limit(20));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>توکن API</h2>
      <form action={requestApiToken}>
        <button className="panel-btn" type="submit">
          درخواست توکن API
        </button>
      </form>
      {!rows?.length && <p className="panel-muted">درخواستی ثبت نشده است.</p>}
      {rows?.map((r) => (
        <div key={r.id} className="panel-card">
          {r.status} — {r.createdAt.toISOString().slice(0, 10)}
        </div>
      ))}
    </>
  );
}