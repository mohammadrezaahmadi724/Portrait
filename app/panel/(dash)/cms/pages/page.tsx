import { desc } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { cmsPages } from "../../../../../db/schema";
import {
  approveCmsPage,
  createCmsPage,
  deleteCmsPage,
  updateCmsPage,
} from "./actions";

export default async function CmsPagesAdminPage() {
  const db = getDb();
  const rows = db
    ? await db.select().from(cmsPages).orderBy(desc(cmsPages.sortOrder))
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>صفحات CMS</h2>
      <p className="panel-muted">
        آدرس عمومی: /portrait-cms/pages/[slug] — با *.html فعلی تصادم ندارد.
        پیش‌نویس noindex است؛ انتشار فقط با تأیید ادمین.
      </p>
      <form className="panel-card" action={createCmsPage}>
        <h3>صفحهٔ جدید</h3>
        <input className="panel-input" name="title" placeholder="عنوان" required />
        <input className="panel-input" name="slug" placeholder="slug" required />
        <textarea
          className="panel-textarea"
          name="bodyHtml"
          rows={4}
          placeholder="HTML بدنه"
        />
        <button className="panel-btn" type="submit" disabled={!db}>
          ایجاد پیش‌نویس
        </button>
      </form>
      <div className="panel-card">
        <table className="panel-table">
          <thead>
            <tr>
              <th>عنوان</th>
              <th>slug</th>
              <th>وضعیت</th>
              <th>ترتیب</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="panel-muted">
                  داده‌ای نیست.
                </td>
              </tr>
            )}
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.slug}</td>
                <td>{p.status}</td>
                <td>{p.sortOrder}</td>
                <td>
                  <form action={updateCmsPage} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="title" value={p.title} />
                    <input type="hidden" name="slug" value={p.slug} />
                    <input type="hidden" name="bodyHtml" value={p.bodyHtml} />
                    <input
                      type="hidden"
                      name="sortOrder"
                      value={String(p.sortOrder)}
                    />
                    <button className="panel-btn" type="submit" disabled>
                      ویرایش (فرم کامل بعداً)
                    </button>
                  </form>{" "}
                  {p.status !== "published" && (
                    <form action={approveCmsPage} style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="panel-btn" type="submit" disabled={!db}>
                        انتشار
                      </button>
                    </form>
                  )}{" "}
                  <form action={deleteCmsPage} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={p.id} />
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