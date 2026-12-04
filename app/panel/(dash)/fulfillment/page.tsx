import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopFulfillments } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";

export default async function FulfillmentAdminPage() {
  await guardPanelPage("store");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(shopFulfillments)
      .orderBy(desc(shopFulfillments.createdAt))
      .limit(40));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تحویل</h2>
      {!rows?.length && <p className="panel-muted">آیتم تحویلی نیست.</p>}
      {rows?.map((f) => (
        <div key={f.id} className="panel-card">
          {f.mode} — {f.status}
          {f.buyerEmail && <p className="panel-muted">{f.buyerEmail}</p>}
        </div>
      ))}
    </>
  );
}