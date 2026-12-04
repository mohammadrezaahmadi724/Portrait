import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { articles } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import {
  createArticle,
  deleteArticle,
  setArticleStatus,
  updateArticle,
} from "./actions";

export default async function ArticlesAdminPage() {
  const user = await guardPanelPage("cms_articles");
  const db = getDb();
  const rows = db
    ? await db.select().from(articles).orderBy(desc(articles.updatedAt))
    : [];

  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "staff" || isAdmin;

  return (
    <>
      <h2 style={{ marginTop: 0 }}>مقالات</h2>
      <p className="panel-muted">
        blog.html و blog-details.html دست نخورده. بازنویسی ربات فقط وضعیت
        rewrite_pending_approval — بدون موتور بازنویسی.
      </p>
      <form className="panel-card" action={createArticle}>
        <h3>مقالهٔ جدید</h3>
        <input className="panel-input" name="title" placeholder="عنوان" required />
        <input className="panel-input" name="slug" placeholder="slug" required />
        <textarea
          className="panel-textarea"
          name="bodyHtml"
          rows={6}
          placeholder="HTML بدنه"
        />
        <button className="panel-btn" type="submit" disabled={!db || !isStaff}>
          پیش‌نویس
        </button>
      </form>
      {rows.map((a) => {
        const canEdit =
          isAdmin ||
          (isStaff &&
            a.authorUserId === user?.id &&
            (a.status === "draft" || a.status === "pending_approval"));
        const canDeletePublished = isAdmin;
        const canDeleteStaff =
          isStaff &&
          a.authorUserId === user?.id &&
          (a.status === "draft" || a.status === "pending_approval");
        const showDelete =
          a.status === "published" ? canDeletePublished : canDeleteStaff || isAdmin;

        return (
          <div key={a.id} className="panel-card">
            <p className="panel-muted">
              وضعیت: {a.status}
              {a.authorUserId ? ` — نویسنده: ${a.authorUserId}` : ""}
            </p>
            {canEdit ? (
              <form action={updateArticle}>
                <input type="hidden" name="id" value={a.id} />
                <input
                  className="panel-input"
                  name="title"
                  defaultValue={a.title}
                  required
                />
                <input
                  className="panel-input"
                  name="slug"
                  defaultValue={a.slug}
                  required
                />
                <textarea
                  className="panel-textarea"
                  name="bodyHtml"
                  rows={8}
                  defaultValue={a.bodyHtml}
                />
                <button className="panel-btn" type="submit" disabled={!db}>
                  ذخیره
                </button>
              </form>
            ) : (
              <>
                <strong>{a.title}</strong>
                <p className="panel-muted">{a.slug}</p>
              </>
            )}
            <div style={{ marginTop: "0.75rem" }}>
              {(isAdmin ||
                (user.role === "staff" &&
                  a.authorUserId === user.id &&
                  a.status === "draft")) && (
                <form action={setArticleStatus} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="pending_approval" />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    ارسال برای تأیید
                  </button>
                </form>
              )}{" "}
              {isAdmin && (
                <>
                  <form action={setArticleStatus} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="status" value="published" />
                    <button className="panel-btn" type="submit" disabled={!db}>
                      انتشار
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
                  {a.status !== "draft" && (
                    <form action={setArticleStatus} style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value="draft" />
                      <button className="panel-btn" type="submit" disabled={!db}>
                        برگشت به پیش‌نویس
                      </button>
                    </form>
                  )}{" "}
                </>
              )}
              {showDelete && (
                <form action={deleteArticle} style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="panel-btn" type="submit" disabled={!db}>
                    حذف
                  </button>
                </form>
              )}
            </div>
          </div>
        );
      })}
      {rows.length === 0 && (
        <p className="panel-muted">داده‌ای نیست.</p>
      )}
    </>
  );
}