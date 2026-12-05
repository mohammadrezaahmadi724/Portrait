import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { supportTickets } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerTicketsPage() {
  const user = await guardCustomerPortal("tickets");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.userId, user.id))
      .orderBy(desc(supportTickets.updatedAt))
      .limit(30));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تیکت‌ها</h2>
      {!rows?.length && <p className="panel-muted">تیکتی باز نیست.</p>}
      {rows?.map((t) => (
        <div key={t.id} className="panel-card">
          <strong>
            <Link href={`/panel/account/tickets/${t.id}`}>{t.subject}</Link>
          </strong>
          <p className="panel-muted">وضعیت: {t.status}</p>
        </div>
      ))}
    </>
  );
}