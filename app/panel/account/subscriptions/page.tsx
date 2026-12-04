import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopSubscriptions } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerSubscriptionsPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(shopSubscriptions)
      .where(eq(shopSubscriptions.userId, user.id))
      .orderBy(desc(shopSubscriptions.endsAt))
      .limit(50));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>اشتراک‌ها</h2>
      {!rows?.length && <p className="panel-muted">اشتراک فعالی نیست.</p>}
      {rows?.map((s) => (
        <div key={s.id} className="panel-card">
          <p>
            {s.status} — پایان: {s.endsAt.toISOString().slice(0, 10)}
          </p>
        </div>
      ))}
    </>
  );
}