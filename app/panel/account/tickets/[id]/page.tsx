import { and, asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "../../../../../db/client";
import { supportTicketMessages, supportTickets } from "../../../../../db/schema";
import { formatTehranFa } from "../../../../../lib/datetime/format-tehran-fa";
import { guardCustomerPortal } from "../../../../../lib/panel/customer-access";
import { replyCustomerTicket } from "../actions";
import { ticketMessageAuthorLabel } from "../../../../../lib/tickets/author-label";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function CustomerTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await guardCustomerPortal("tickets");
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const db = getDb();
  if (!db) notFound();

  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(and(eq(supportTickets.id, id), eq(supportTickets.userId, user.id)));
  if (!ticket) notFound();

  const messages = await db
    .select()
    .from(supportTicketMessages)
    .where(eq(supportTicketMessages.ticketId, ticket.id))
    .orderBy(asc(supportTicketMessages.createdAt));

  return (
    <>
      <p>
        <Link href="/panel/account/tickets">← بازگشت به تیکت‌ها</Link>
      </p>
      <h2 style={{ marginTop: 0 }}>{ticket.subject}</h2>
      <p className="panel-muted">
        وضعیت: {ticket.status} — به‌روزرسانی: {formatTehranFa(ticket.updatedAt)}
      </p>
      <p className="panel-muted">پیوست فعلاً پشتیبانی نمی‌شود.</p>
      {!messages.length && <p className="panel-muted">پاسخی ثبت نشده است.</p>}
      {messages.map((m) => (
        <div key={m.id} className="panel-card" style={{ marginBottom: "0.75rem" }}>
          <p className="panel-muted" style={{ margin: "0 0 0.5rem" }}>
            {formatTehranFa(m.createdAt)}
            {ticketMessageAuthorLabel(m.authorUserId, ticket.userId)}
          </p>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{m.body}</p>
        </div>
      ))}
      <form className="panel-card" action={replyCustomerTicket}>
        <input type="hidden" name="ticketId" value={ticket.id} />
        <h3>پاسخ شما</h3>
        <textarea className="panel-textarea" name="body" rows={4} required />
        <button className="panel-btn" type="submit">
          ارسال
        </button>
      </form>
    </>
  );
}