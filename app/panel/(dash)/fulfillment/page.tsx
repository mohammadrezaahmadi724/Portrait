import { and, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopFulfillments } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { claimFulfillmentJob } from "./actions";

export default async function ManualFulfillmentPage() {
  await guardPanelPage("manual_fulfillment_ops");
  const enabled = await isModuleEnabled("manual_fulfillment_ops");
  const db = getDb();
  const rows =
    enabled && db
      ? await db
          .select()
          .from(shopFulfillments)
          .where(eq(shopFulfillments.status, "pending"))
          .limit(50)
      : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تحویل دستی</h2>
      {!enabled && (
        <p className="panel-muted">ماژول manual_fulfillment_ops خاموش است.</p>
      )}
      {!rows.length && enabled && <p className="panel-muted">داده‌ای نیست.</p>}
      {rows.map((f) => (
        <div key={f.id} className="panel-card" style={{ display: "flex", gap: "1rem" }}>
          <div>
            <strong>{f.id}</strong>
            <p className="panel-muted">
              {f.mode} — {f.status}
            </p>
          </div>
          <form action={claimFulfillmentJob}>
            <input type="hidden" name="id" value={f.id} />
            <button className="panel-btn" type="submit" disabled={!db}>
              برداشتن کار
            </button>
          </form>
        </div>
      ))}
    </>
  );
}