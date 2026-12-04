import { desc } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { cmsPages } from "../../../../../db/schema";
import { guardPanelPage } from "../../../../../lib/panel/page-access";
import {
  approveCmsPage,
  createCmsPage,
  deleteCmsPage,
  updateCmsPage,
} from "./actions";

export default async function CmsPagesAdminPage() {
  await guardPanelPage("cms_pages");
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
      {rows.map((p) => (
        <form key={p.id} className="panel-card" action={updateCmsPage}>
          <h3>ویرایش: {p.title}</h3>
          <p className="panel-muted">
            وضعیت: {p.status} — id: {p.id}
          </p>
          <input type="hidden" name="id" value={p.id} />
          <label className="panel-muted">عنوان</label>
          <input
            className="panel-input"
            name="title"
            defaultValue={p.title}
            required
          />
          <label className="panel-muted">slug</label>
          <input
            className="panel-input"
            name="slug"
            defaultValue={p.slug}
            required
          />
          <label className="panel-muted">ترتیب</label>
          <input
            className="panel-input"
            name="sortOrder"
            type="number"
            defaultValue={p.sortOrder}
          />
          <label className="panel-muted">bodyHtml</label>
          <textarea
            className="panel-textarea"
            name="bodyHtml"
            rows={10}
            defaultValue={p.bodyHtml}
          />
          <button className="panel-btn" type="submit" disabled={!db}>
            ذخیرهٔ ویرایش
          </button>
        </form>
      ))}
      {rows.length > 0 && (
        <div className="panel-card">
          <h3>انتشار و حذف</h3>
          {rows.map((p) => (
            <div key={`actions-${p.id}`} style={{ marginBottom: "0.75rem" }}>
              <span className="panel-muted">{p.title} — </span>
              {p.status !== "published" && (
                <form action={approveCmsPage} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    انتشار (ادمین)
                  </button>
                </form>
              )}{" "}
              <form action={deleteCmsPage} style={{ display: "inline" }}>
                <input type="hidden" name="id" value={p.id} />
                <button className="panel-btn" type="submit" disabled={!db}>
                  حذف
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}