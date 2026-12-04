import { desc } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { seoRedirects } from "../../../../../db/schema";
import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { createRedirect, deleteRedirect } from "./actions";

export default async function SeoRedirectsPage() {
  await guardPanelPage("seo_cms");
  const db = getDb();
  const rows = db
    ? await db.select().from(seoRedirects).orderBy(desc(seoRedirects.createdAt))
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>ریدایرکت (فقط جدول ادمین)</h2>
      <p className="panel-muted">
        روی سایت HTML فعلی یا middleware سیم نشده. فقط ثبت در دیتابیس.
      </p>
      <form className="panel-card" action={createRedirect}>
        <input className="panel-input" name="fromPath" placeholder="از مسیر" required />
        <input className="panel-input" name="toUrl" placeholder="به URL" required />
        <select className="panel-select" name="code" defaultValue="301">
          <option value="301">301</option>
          <option value="302">302</option>
          <option value="303">303</option>
        </select>
        <button className="panel-btn" type="submit" disabled={!db}>
          افزودن
        </button>
      </form>
      <div className="panel-card">
        <table className="panel-table">
          <thead>
            <tr>
              <th>از</th>
              <th>به</th>
              <th>کد</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.fromPath}</td>
                <td>{r.toUrl}</td>
                <td>{r.code}</td>
                <td>
                  <form action={deleteRedirect}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="panel-btn" type="submit" disabled={!db}>
                      حذف
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}