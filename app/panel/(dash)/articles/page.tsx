import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { articles } from "../../../../db/schema";
import { createArticle, deleteArticle, setArticleStatus } from "./actions";

export default async function ArticlesAdminPage() {
  const db = getDb();
  const rows = db
    ? await db.select().from(articles).orderBy(desc(articles.updatedAt))
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>مقالات</h2>
      <p className="panel-muted">
        blog.html و blog-details.html دست نخورده. بازنویسی ربات فقط وضعیت
        rewrite_pending_approval — بدون موتور بازنویسی.
      </p>
      <form className="panel-card" action={createArticle}>
        <input className="panel-input" name="title" placeholder="عنوان" required />
        <input className="panel-input" name="slug" placeholder="slug" required />
        <button className="panel-btn" type="submit" disabled={!db}>
          پیش‌نویس
        </button>
      </form>
      <ArticlesTable rows={rows} db={!!db} />
    </>
  );
}

function ArticlesTable({
  rows,
  db,
}: {
  rows: {
    id: string;
    title: string;
    status: string;
  }[];
  db: boolean;
}) {
  return (
    <div className="panel-card">
      <table className="panel-table">
        <thead>
          <tr>
            <th>عنوان</th>
            <th>وضعیت</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={3} className="panel-muted">
                داده‌ای نیست.
              </td>
            </tr>
          )}
          {rows.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.status}</td>
              <td>
                <form action={setArticleStatus} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="pending_approval" />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    ارسال برای تأیید
                  </button>
                </form>{" "}
                <form action={setArticleStatus} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <input
                    type="hidden"
                    name="status"
                    value="rewrite_pending_approval"
                  />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    بازنویسی در انتظار تأیید
                  </button>
                </form>{" "}
                <form action={setArticleStatus} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="published" />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    انتشار (ادمین)
                  </button>
                </form>{" "}
                <form action={deleteArticle} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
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
  );
}