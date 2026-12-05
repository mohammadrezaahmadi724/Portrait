import { guardPanelPage } from "../../../../lib/panel/page-access";
import {
  listSiteSettingsRevisions,
  readSiteSettingsForPanel,
  restoreSiteSettingsRevisionAction,
  saveSiteSettingsAction,
} from "./actions";

export default async function SiteSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await guardPanelPage("site_settings");
  const { error, saved } = await searchParams;
  const data = await readSiteSettingsForPanel();
  const revisions = await listSiteSettingsRevisions();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تنظیمات</h2>
      {error === "module" && <p className="panel-warn">ماژول تنظیمات سایت خاموش است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {error === "validation" && <p className="panel-warn">ورودی نامعتبر است.</p>}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      {data.dbMissing && <p className="panel-warn">DATABASE_URL تنظیم نشده؛ فقط پیش‌فرض نمایش داده می‌شود.</p>}
      <form action={saveSiteSettingsAction} className="panel-card" style={{ maxWidth: 520 }}>
        <label className="panel-muted">ایمیل تماس</label>
        <input className="panel-input" name="email" type="email" required defaultValue={data.contact.email} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          آدرس
        </label>
        <input className="panel-input" name="address" required defaultValue={data.contact.address} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          تلفن نمایشی
        </label>
        <input className="panel-input" name="phoneDisplay" required defaultValue={data.contact.phoneDisplay} />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          لینک تلفن (E.164)
        </label>
        <input
          className="panel-input"
          name="phoneLink"
          required
          defaultValue={data.contact.phoneLink}
          placeholder="tel:+989120835424"
        />
        <button className="panel-btn" type="submit" style={{ marginTop: "1.25rem" }} disabled={!data.enabled}>
          ذخیره
        </button>
      </form>
      {revisions.length > 0 && (
        <div className="panel-card" style={{ maxWidth: 520, marginTop: "1.5rem" }}>
          <h3>بازگردانی revision</h3>
          <ul className="panel-muted" style={{ paddingRight: "1rem" }}>
            {revisions.map((r) => (
              <li key={r.id} style={{ marginBottom: "0.5rem" }}>
                <span>{r.createdAt?.toISOString?.() ?? String(r.createdAt)}</span>
                <form action={restoreSiteSettingsRevisionAction} style={{ display: "inline", marginRight: "0.5rem" }}>
                  <input type="hidden" name="revisionId" value={r.id} />
                  <button className="panel-btn" type="submit">
                    بازگردانی
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}