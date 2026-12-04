import { getDb } from "../../../../db/client";
import { ticketDepartments, supportTickets } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { createDepartment } from "./actions";

export default async function TicketsAdminPage() {
  await guardPanelPage("tickets");
  const db = getDb();
  const departments = db ? await db.select().from(ticketDepartments) : [];
  const tickets = db ? await db.select().from(supportTickets).limit(30) : [];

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