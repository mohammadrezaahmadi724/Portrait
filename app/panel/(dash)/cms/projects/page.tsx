import { desc } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "../../../../../db/client";
import { cmsProjects } from "../../../../../db/schema";
import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export default async function CmsProjectsPanelPage() {
  await guardPanelPage("cms_projects");
  if (!(await isModuleEnabled("cms_projects"))) {
    return <p className="panel-muted">ماژول پروژه‌ها خاموش است.</p>;
  }
  const db = getDb();
  const rows = db
    ? await db.select().from(cmsProjects).orderBy(desc(cmsProjects.updatedAt)).limit(100)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پروژه‌ها و نمونه‌کارها</h2>
      <p className="panel-muted">افزودن از migration و DB تست (شاخه ۴۴) — فرم کامل در دور بعد.</p>
      {!rows.length && <p className="panel-muted">داده‌ای نیست.</p>}
      <table className="panel-card" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>عنوان</th>
            <th>slug</th>
            <th>انتشار</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <Link href={`/panel/cms/projects/${r.id}`}>{r.title}</Link>
              </td>
              <td>{r.slug}</td>
              <td>{r.published ? "بله" : "خیر"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}