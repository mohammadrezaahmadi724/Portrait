import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopAdminAudit } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";

export default async function AuditViewerPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string }>;
}) {
  await guardPanelPage("audit_log");
  const { entity } = await searchParams;
  const db = getDb();
  const rows = db
    ? entity
      ? await db
          .select()
          .from(shopAdminAudit)
          .where(eq(shopAdminAudit.entity, entity))
          .orderBy(desc(shopAdminAudit.createdAt))
          .limit(100)
      : await db
          .select()
          .from(shopAdminAudit)
          .orderBy(desc(shopAdminAudit.createdAt))
          .limit(100)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>ممیزی فروشگاه</h2>
      <p className="panel-card">
        <a
          className="panel-btn"
          href={`/panel/api/admin/audit-export${entity ? `?entity=${encodeURIComponent(entity)}` : ""}`}
        >
          خروجی CSV (BOM)
        </a>
      </p>
      {!rows?.length && <p className="panel-muted">داده‌ای نیست.</p>}
      <table className="panel-card" style={{ width: "100%", fontSize: "0.8rem" }}>
        <thead>
          <tr>
            <th>زمان</th>
            <th>entity</th>
            <th>action</th>
          </tr>
        </thead>
        <tbody>
          {rows?.map((r) => (
            <tr key={r.id}>
              <td>{r.createdAt.toISOString()}</td>
              <td>
                {r.entity}/{r.entityId}
              </td>
              <td>{r.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}