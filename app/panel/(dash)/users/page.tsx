import UserSearchClient from "./user-search-client";
import { getDb } from "../../../../db/client";
import { users } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { createStaffUser } from "./actions";

export default async function UsersAdminPage() {
  await guardPanelPage("customers_staff");
  const db = getDb();
  const list = db ? await db.select().from(users).limit(50) : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>کاربران — مشتری و پرسنل</h2>
      <UserSearchClient />
      <form className="panel-card" action={createStaffUser}>
        <h3>پرسنل جدید (ادمین)</h3>
        <input className="panel-input" name="email" type="email" required />
        <input className="panel-input" name="password" type="password" required />
        <select className="panel-select" name="role" defaultValue="staff">
          <option value="staff">staff</option>
          <option value="admin">admin</option>
          <option value="customer">customer</option>
        </select>
        <input className="panel-input" name="displayName" placeholder="نام نمایشی" />
        <button className="panel-btn" type="submit" disabled={!db}>
          ایجاد
        </button>
      </form>
      <div className="panel-card">
        <table className="panel-table">
          <thead>
            <tr>
              <th>ایمیل</th>
              <th>نقش</th>
              <th>نام</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={3} className="panel-muted">
                  داده‌ای نیست.
                </td>
              </tr>
            )}
            {list.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.displayName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}