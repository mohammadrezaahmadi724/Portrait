import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { readCaptchaSettingsForPanel, saveCaptchaSettingsAction } from "./actions";

export default async function CaptchaSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await guardPanelPage("captcha");
  const { error, saved } = await searchParams;
  const data = await readCaptchaSettingsForPanel();
  const c = data.config;

  const fields: { name: keyof typeof c; label: string }[] = [
    { name: "login", label: "ورود" },
    { name: "signup", label: "ثبت‌نام" },
    { name: "otp_request", label: "درخواست OTP" },
    { name: "contact_form", label: "فرم تماس عمومی" },
    { name: "email_subscribe", label: "عضویت خبرنامه" },
  ];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تنظیمات کپچا (ALTCHA)</h2>
      {error === "module" && <p className="panel-warn">ماژول captcha خاموش است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      <p className="panel-muted">
        کلید سرور: <code>ALTCHA_HMAC_SECRET</code> — اعتبارسنجی در <code>lib/captcha/altcha.ts</code>
      </p>
      <form action={saveCaptchaSettingsAction} className="panel-card" style={{ maxWidth: 520 }}>
        {fields.map((f) => (
          <label key={f.name} className="panel-muted" style={{ display: "block", marginBottom: "0.5rem" }}>
            <input type="checkbox" name={f.name} defaultChecked={c[f.name]} /> {f.label}
          </label>
        ))}
        <button className="panel-btn" type="submit" style={{ marginTop: "1rem" }} disabled={!data.enabled}>
          ذخیره
        </button>
      </form>
    </>
  );
}