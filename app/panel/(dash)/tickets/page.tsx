import { getDb } from "../../../../db/client";
import { ticketDepartments } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { listTicketsForStaffUser } from "../../../../lib/tickets/staff-scope";
import { createDepartment } from "./actions";

export default async function TicketsAdminPage() {
  const user = await guardPanelPage("tickets");
  const db = getDb();
  const departments = db ? await db.select().from(ticketDepartments) : [];
  const tickets = await listTicketsForStaffUser(user.id, user.role);

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تیکت و دپارتمان</h2>
      <form action={createDepartment} className="panel-card">
        <input name="name" placeholder="نام دپارتمان" required />{" "}
        <button className="panel-btn" type="submit" disabled={!db}>
          ایجاد
        </button>
      </form>
      {!departments.length && <p className="panel-muted">دپارتمانی نیست.</p>}
      <ul>
        {departments.map((d) => (
          <li key={d.id}>{d.name}</li>
        ))}
      </ul>
      <h3>تیکت‌ها</h3>
      {!tickets.length && <p className="panel-muted">تیکتی نیست.</p>}
      {tickets.map((t) => (
        <div key={t.id} className="panel-card">
          {t.subject} — {t.status}
        </div>
      ))}
    </>
  );
}