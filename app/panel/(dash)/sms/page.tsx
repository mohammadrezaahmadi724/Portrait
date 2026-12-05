import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { smsOutbox, smsTemplates } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import {
  processOneSmsOutbox,
  queueSmsTestSend,
  saveSmsTemplateMapping,
} from "./actions";

const ACTION_KEYS = [
  "login_otp",
  "payment_success",
  "order_delivered",
  "ticket_reply",
  "renewal_reminder",
  "subscription_expiring",
  "manual_fulfillment_ready",
  "wallet_topup",
  "refund",
] as const;

export default async function SmsAdminPage() {
  await guardPanelPage("sms");
  const enabled = await isModuleEnabled("sms");
  const db = getDb();
  const templates = enabled && db ? await db.select().from(smsTemplates) : [];
  const outbox =
    enabled && db
      ? await db.select().from(smsOutbox).orderBy(desc(smsOutbox.createdAt)).limit(30)
      : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پیامک sms.ir</h2>
      {!enabled && <p className="panel-muted">ماژول sms خاموش است.</p>}
      <form className="panel-card" action={saveSmsTemplateMapping}>
        <h3>نگاشت قالب</h3>
        <select className="panel-input" name="actionKey" required>
          {ACTION_KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <input className="panel-input" name="templateId" placeholder="templateId" required />
        <input
          className="panel-input"
          name="parameterNames"
          placeholder="نام پارامترها با کاما، مثلا Code"
        />
        <button className="panel-btn" type="submit" disabled={!db}>
          ذخیره
        </button>
      </form>
      <form className="panel-card" action={queueSmsTestSend}>
        <h3>ارسال آزمایشی (صف)</h3>
        <select className="panel-input" name="actionKey" required>
          {ACTION_KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <input className="panel-input" name="mobile" placeholder="09..." required />
        <input className="panel-input" name="code" placeholder="کد کوتاه (≤۲۵)" maxLength={25} />
        <button className="panel-btn" type="submit" disabled={!db}>
          صف
        </button>
      </form>
      <div className="panel-card">
        <h3>قالب‌های ثبت‌شده</h3>
        {!templates.length && <p className="panel-muted">داده‌ای نیست.</p>}
        <ul>
          {templates.map((t) => (
            <li key={t.id}>
              {t.actionKey} → {t.templateId}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel-card">
        <h3>لاگ outbox</h3>
        {!outbox.length && <p className="panel-muted">داده‌ای نیست.</p>}
        {outbox.map((o) => (
          <div key={o.id} style={{ marginBottom: "0.5rem" }}>
            {o.actionKey} → {o.mobile} — {o.status}
            {o.status === "pending" && (
              <form action={processOneSmsOutbox} style={{ display: "inline" }}>
                <input type="hidden" name="id" value={o.id} />
                <button className="panel-btn" type="submit">
                  ارسال
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}