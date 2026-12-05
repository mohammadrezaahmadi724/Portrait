import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { panelUserNotifications } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { formatTehranFa } from "../../../../lib/datetime/format-tehran-fa";
import { markNotificationsRead } from "./actions";

export default async function CustomerNotificationsPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(panelUserNotifications)
      .where(eq(panelUserNotifications.userId, user.id))
      .orderBy(desc(panelUserNotifications.createdAt))
      .limit(50));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>اعلان‌ها</h2>
      <form action={markNotificationsRead}>
        <button className="panel-btn" type="submit" disabled={!rows?.length}>
          علامت‌گذاری همه به‌عنوان خوانده‌شده
        </button>
      </form>
      {!rows?.length && <p className="panel-muted">داده‌ای نیست.</p>}
      {rows?.map((n) => (
        <div key={n.id} className="panel-card">
          <strong>{n.title}</strong>
          {!n.read && <span className="panel-muted"> (جدید)</span>}
          <p>{n.body}</p>
          <p className="panel-muted">{formatTehranFa(n.createdAt)} — {n.kind}</p>
        </div>
      ))}
    </>
  );
}