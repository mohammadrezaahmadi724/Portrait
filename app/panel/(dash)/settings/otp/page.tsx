import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { readOtpSettingsForPanel, saveOtpSettingsAction } from "./actions";

export default async function OtpSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await guardPanelPage("auth_otp");
  const { error, saved } = await searchParams;
  const data = await readOtpSettingsForPanel();
  const c = data.config;

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تنظیمات OTP</h2>
      {error === "module" && <p className="panel-warn">ماژول OTP خاموش است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      <p className="panel-muted">
        پیامک از الگوی sms.ir با <code>SMS_IR_TEMPLATE_ID</code> — نیازمند بررسی اگر در پنل SMS ثبت نشده باشد.
      </p>
      <form action={saveOtpSettingsAction} className="panel-card" style={{ maxWidth: 560 }}>
        <label className="panel-muted">
          <input type="checkbox" name="emailEnabled" defaultChecked={c.emailEnabled} /> کانال ایمیل
        </label>
        <label className="panel-muted" style={{ display: "block", marginTop: "0.5rem" }}>
          <input type="checkbox" name="smsEnabled" defaultChecked={c.smsEnabled} /> کانال پیامک
        </label>
        <h3 style={{ marginTop: "1.25rem" }}>جریان‌ها</h3>
        {(
          [
            ["flow_login", "ورود", c.flows.login],
            ["flow_signup", "ثبت‌نام", c.flows.signup],
            ["flow_password_reset", "بازیابی رمز", c.flows.password_reset],
            ["flow_sensitive_action", "کار حساس", c.flows.sensitive_action],
          ] as const
        ).map(([name, label, checked]) => (
          <label key={name} className="panel-muted" style={{ display: "block" }}>
            <input type="checkbox" name={name} defaultChecked={checked} /> {label}
          </label>
        ))}
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          طول کد
        </label>
        <input className="panel-input" name="codeLength" type="number" min={4} max={8} defaultValue={c.codeLength} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          TTL (ثانیه)
        </label>
        <input className="panel-input" name="ttlSeconds" type="number" defaultValue={c.ttlSeconds} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          حداکثر تلاش
        </label>
        <input className="panel-input" name="maxAttempts" type="number" defaultValue={c.maxAttempts} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          فاصلهٔ ارسال مجدد (ثانیه)
        </label>
        <input className="panel-input" name="resendSeconds" type="number" defaultValue={c.resendSeconds} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          سقف روزانه برای هر مقصد
        </label>
        <input
          className="panel-input"
          name="dailyCapPerDestination"
          type="number"
          defaultValue={c.dailyCapPerDestination}
        />
        <button className="panel-btn" type="submit" style={{ marginTop: "1.25rem" }} disabled={!data.enabled}>
          ذخیره
        </button>
      </form>
    </>
  );
}