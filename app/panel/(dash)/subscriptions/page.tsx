import { desc } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "../../../../db/client";
import { shopSubscriptions } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export default async function AdminSubscriptionsPage() {
  await guardPanelPage("store");
  if (!(await isModuleEnabled("store"))) {
    return <p className="panel-muted">ماژول فروشگاه خاموش است.</p>;
  }
  const db = getDb();
  const rows = db
    ? await db.select().from(shopSubscriptions).orderBy(desc(shopSubscriptions.createdAt)).limit(100)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>اشتراک‌ها</h2>
      {!rows.length && <p className="panel-muted">داده‌ای نیست.</p>}
      <table className="panel-card" style={{ width: "100%", fontSize: "0.85rem" }}>
        <thead>
          <tr>
            <th>وضعیت</th>
            <th>شروع</th>
            <th>پایان</th>
            <th>کاربر</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.status}</td>
              <td>{r.startedAt?.toISOString?.().slice(0, 10) ?? "—"}</td>
              <td>{r.endsAt?.toISOString?.().slice(0, 10) ?? "—"}</td>
              <td>
                <Link href={`/panel/users/${r.userId}`}>{r.userId.slice(0, 8)}…</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}