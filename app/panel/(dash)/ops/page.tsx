import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import {
  emailOutbox,
  internalQueueJobs,
  smsOutbox,
} from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { PORTRAIT_MODULE_DEFINITIONS } from "../../../../lib/modules/definitions";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export default async function OpsHealthPage() {
  await guardPanelPage("ops_dashboard");
  const db = getDb();
  if (!db) {
    return <p className="panel-muted">DATABASE_URL تنظیم نشده است.</p>;
  }
  const failedJobs = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.status, "failed"));
  const pendingJobs = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.status, "pending"));
  const smsPending = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(smsOutbox)
    .where(eq(smsOutbox.status, "pending"));
  const emailPending = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(emailOutbox)
    .where(eq(emailOutbox.status, "pending"));
  const recentCron = await db
    .select()
    .from(internalQueueJobs)
    .orderBy(desc(internalQueueJobs.updatedAt))
    .limit(5);
  const modules = [];
  for (const m of PORTRAIT_MODULE_DEFINITIONS) {
    modules.push({ key: m.key, enabled: await isModuleEnabled(m.key) });
  }

  return (
    <>
      <h2 style={{ marginTop: 0 }}>سلامت عملیات</h2>
      <table className="panel-card" style={{ width: "100%" }}>
        <tbody>
          <tr>
            <td>صف pending</td>
            <td>{pendingJobs[0]?.c ?? 0}</td>
          </tr>
          <tr>
            <td>job failed</td>
            <td>{failedJobs[0]?.c ?? 0}</td>
          </tr>
          <tr>
            <td>sms outbox pending</td>
            <td>{smsPending[0]?.c ?? 0}</td>
          </tr>
          <tr>
            <td>email outbox pending</td>
            <td>{emailPending[0]?.c ?? 0}</td>
          </tr>
        </tbody>
      </table>
      <h3>آخرین jobها</h3>
      {!recentCron.length && <p className="panel-muted">داده‌ای نیست.</p>}
      <ul>
        {recentCron.map((j) => (
          <li key={j.id}>
            {j.jobType} — {j.status} — {j.updatedAt.toISOString()}
          </li>
        ))}
      </ul>
      <h3>ماژول‌ها</h3>
      <table style={{ width: "100%", fontSize: "0.85rem" }}>
        <tbody>
          {modules.map((m) => (
            <tr key={m.key}>
              <td>{m.key}</td>
              <td>{m.enabled ? "on" : "off"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}