import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { listSiteFontOptions } from "../../../../../lib/site-font/registry";
import { readSiteFontForPanel, saveSiteFontAction } from "./actions";

export default async function SiteFontSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await guardPanelPage("site_settings");
  const { error, saved } = await searchParams;
  const data = await readSiteFontForPanel();
  const options = listSiteFontOptions();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>فونت سایت</h2>
      <p className="panel-muted">
        <a href="/panel/settings">← تنظیمات تماس</a>
      </p>
      {error === "module" && <p className="panel-warn">ماژول تنظیمات سایت خاموش است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      {data.dbMissing && (
        <p className="panel-warn">DATABASE_URL تنظیم نشده؛ فقط پیش‌فرض نمایش داده می‌شود.</p>
      )}
      <form action={saveSiteFontAction} className="panel-card" style={{ maxWidth: 520 }}>
        <label className="panel-muted">بستهٔ فونت</label>
        <select className="panel-input" name="siteFont" defaultValue={data.fontKey}>
          {options.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
        <p className="panel-muted" style={{ marginTop: "1rem", lineHeight: 1.7 }}>
          پیش‌نمایش: متن فارسی و رقم ۱۲۳۴۵۶۷۸۹۰
        </p>
        <button className="panel-btn" type="submit" style={{ marginTop: "1.25rem" }} disabled={!data.enabled}>
          ذخیره
        </button>
      </form>
    </>
  );
}