import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { internalQueueJobs, notificationOutbox } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { queueSmsPlaceholder, queueEmailFormAction, replayFailedQueueJob } from "./actions";

export default async function QueuePage() {
  await guardPanelPage("queue_cron");
  const db = getDb();
  const jobs = db
    ? await db
        .select()
        .from(internalQueueJobs)
        .orderBy(desc(internalQueueJobs.createdAt))
        .limit(30)
    : [];
  const outbox = db
    ? await db
        .select()
        .from(notificationOutbox)
        .orderBy(desc(notificationOutbox.createdAt))
        .limit(30)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>صف داخلی</h2>
      <p className="panel-muted">
        ایمیل و پیامک فقط صف — sms.ir در لحظهٔ کلیک صدا زده نمی‌شود.
      </p>
      <form className="panel-card" action={queueEmailFormAction}>
        <h3>صف ایمیل</h3>
        <input className="panel-input" name="recipient" placeholder="ایمیل" required />
        <input className="panel-input" name="subject" placeholder="موضوع" />
        <textarea className="panel-textarea" name="body" rows={3} required />
        <button className="panel-btn" type="submit" disabled={!db}>
          افزودن به صف
        </button>
      </form>
      <form className="panel-card" action={queueSmsPlaceholder}>
        <h3>صف پیامک</h3>
        <input className="panel-input" name="recipient" placeholder="موبایل" required />
        <textarea className="panel-textarea" name="body" rows={2} required />
        <button className="panel-btn" type="submit" disabled={!db}>
          افزودن به صف (ارسال واقعی خاموش)
        </button>
      </form>
      <div className="panel-card">
        <h3>Jobs</h3>
        <ul className="panel-muted">
          {jobs.map((j) => (
            <li key={j.id} style={{ marginBottom: "0.5rem" }}>
              {j.jobType} — {j.status} — {j.createdAt.toISOString()}
              {j.status === "failed" && (
                <form action={replayFailedQueueJob} style={{ display: "inline", marginRight: "0.5rem" }}>
                  <input type="hidden" name="id" value={j.id} />
                  <button className="panel-btn" type="submit" style={{ marginTop: "0.25rem" }}>
                    اجرای دوباره
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel-card">
        <h3>Outbox</h3>
        <ul className="panel-muted">
          {outbox.map((o) => (
            <li key={o.id}>
              {o.channel} → {o.recipient} — {o.status}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}