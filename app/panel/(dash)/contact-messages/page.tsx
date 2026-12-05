import Link from "next/link";
import { formatTehranFa } from "../../../../lib/datetime/format-tehran-fa";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { listContactMessages, updateContactMessageStatusAction, deleteContactMessageAction } from "./actions";

export default async function ContactMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string; error?: string }>;
}) {
  await guardPanelPage("contact_form");
  const sp = await searchParams;
  const page = Number(sp.page ?? "1") || 1;
  const { rows, total, limit } = await listContactMessages({
    status: sp.status,
    q: sp.q,
    page,
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پیام‌های تماس</h2>
      <form className="panel-card" method="get" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <input className="panel-input" name="q" placeholder="جست‌وجو" defaultValue={sp.q ?? ""} />
        <select className="panel-input" name="status" defaultValue={sp.status ?? ""}>
          <option value="">همه وضعیت‌ها</option>
          {["new", "read", "in_progress", "done", "archived"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="panel-btn" type="submit">
          فیلتر
        </button>
      </form>
      {rows.length === 0 ? (
        <p className="panel-muted">داده‌ای نیست</p>
      ) : (
        <table className="panel-card" style={{ width: "100%", fontSize: "0.85rem" }}>
          <thead>
            <tr>
              <th align="right">تاریخ</th>
              <th align="right">نام</th>
              <th align="right">موضوع</th>
              <th align="right">وضعیت</th>
              <th align="right">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{formatTehranFa(r.createdAt)}</td>
                <td>{r.name}</td>
                <td>{r.subject}</td>
                <td>{r.status}</td>
                <td>
                  <details>
                    <summary>جزئیات</summary>
                    <p className="panel-muted">{r.body}</p>
                    <p className="panel-muted">
                      {r.email && <span>ایمیل: {r.email} </span>}
                      {r.mobile && <span>موبایل: {r.mobile}</span>}
                    </p>
                    <form action={updateContactMessageStatusAction} style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={r.id} />
                      <select name="status" defaultValue={r.status}>
                        {["new", "read", "in_progress", "done", "archived"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button className="panel-btn" type="submit">
                        وضعیت
                      </button>
                    </form>
                    <form action={deleteContactMessageAction} style={{ display: "inline", marginRight: "0.5rem" }}>
                      <input type="hidden" name="id" value={r.id} />
                      <button className="panel-btn" type="submit">
                        حذف
                      </button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {totalPages > 1 && (
        <p className="panel-muted">
          صفحه {page} از {totalPages} —{" "}
          {page > 1 && (
            <Link href={`/panel/contact-messages?page=${page - 1}`}>قبلی</Link>
          )}{" "}
          {page < totalPages && (
            <Link href={`/panel/contact-messages?page=${page + 1}`}>بعدی</Link>
          )}
        </p>
      )}
    </>
  );
}