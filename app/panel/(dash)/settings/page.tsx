import { guardPanelPage } from "../../../../lib/panel/page-access";
import { formatTehranFa } from "../../../../lib/datetime/format-tehran-fa";
import {
  listSiteSettingsRevisions,
  readSiteSettingsForPanel,
  restoreSiteSettingsRevisionAction,
  saveSiteSettingsAction,
} from "./actions";
import { SITE_CONTACT_FIELD_LIMITS } from "../../../../lib/site-settings/parse-contact";

function contactDiffPreview(
  current: { email: string; address: string; phoneDisplay: string; phoneLink: string },
  snap: Record<string, string> | null
): string {
  if (!snap) return "";
  const lines: string[] = [];
  const pairs: [string, keyof typeof current, string][] = [
    ["ایمیل", "email", "contact_email"],
    ["آدرس", "address", "contact_address"],
    ["تلفن", "phoneDisplay", "contact_phone_display"],
    ["لینک", "phoneLink", "contact_phone_link"],
  ];
  for (const [label, curKey, snapKey] of pairs) {
    const before = current[curKey];
    const after = snap[snapKey] ?? "";
    if (before !== after) {
      lines.push(`${label}: ${before} → ${after}`);
    }
  }
  return lines.length ? lines.join("\n") : "بدون تغییر نسبت به مقدار فعلی";
}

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
      <p className="panel-muted">
        <a href="/panel/settings/font">فونت سایت</a>
      </p>
      {error === "module" && <p className="panel-warn">ماژول تنظیمات سایت خاموش است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {error === "validation" && <p className="panel-warn">ورودی نامعتبر است.</p>}
      {error === "too_long" && (
        <p className="panel-warn">
          یکی از فیلدها از حد مجاز طولانی‌تر است (ایمیل تا {SITE_CONTACT_FIELD_LIMITS.MAX_EMAIL}{" "}
          کاراکتر، آدرس تا {SITE_CONTACT_FIELD_LIMITS.MAX_ADDRESS}).
        </p>
      )}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      {data.dbMissing && <p className="panel-warn">DATABASE_URL تنظیم نشده؛ فقط پیش‌فرض نمایش داده می‌شود.</p>}
      <form action={saveSiteSettingsAction} className="panel-card" style={{ maxWidth: 520 }}>
        <label className="panel-muted">ایمیل تماس</label>
        <input
          className="panel-input"
          name="email"
          type="email"
          required
          maxLength={SITE_CONTACT_FIELD_LIMITS.MAX_EMAIL}
          defaultValue={data.contact.email}
        />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          آدرس
        </label>
        <input
          className="panel-input"
          name="address"
          required
          maxLength={SITE_CONTACT_FIELD_LIMITS.MAX_ADDRESS}
          defaultValue={data.contact.address}
        />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          تلفن نمایشی
        </label>
        <input
          className="panel-input"
          name="phoneDisplay"
          required
          maxLength={SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_DISPLAY}
          defaultValue={data.contact.phoneDisplay}
        />
        <label className="panel-muted" style={{ marginTop: "1rem" }}>
          لینک تلفن (E.164)
        </label>
        <input
          className="panel-input"
          name="phoneLink"
          required
          maxLength={SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_LINK}
          defaultValue={data.contact.phoneLink}
          placeholder="tel:+989120835424"
        />
        <button className="panel-btn" type="submit" style={{ marginTop: "1.25rem" }} disabled={!data.enabled}>
          ذخیره
        </button>
      </form>
      {revisions.length > 0 && (
        <div className="panel-card" style={{ maxWidth: 720, marginTop: "1.5rem" }}>
          <h3>بازگردانی revision</h3>
          <ul className="panel-muted" style={{ paddingRight: "1rem", listStyle: "none" }}>
            {revisions.map((r) => {
              const snap = (r.snapshotJson ?? null) as Record<string, string> | null;
              const author =
                r.authorName?.trim() ||
                r.authorEmail?.trim() ||
                "نامشخص";
              const when = formatTehranFa(r.createdAt);
              const preview = contactDiffPreview(data.contact, snap);
              return (
                <li key={r.id} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #333", paddingBottom: "1rem" }}>
                  <div>
                    <strong>{when}</strong>
                    <span style={{ marginRight: "0.5rem" }}>— {author}</span>
                  </div>
                  <pre
                    style={{
                      marginTop: "0.5rem",
                      whiteSpace: "pre-wrap",
                      fontSize: "0.85rem",
                      background: "#111",
                      padding: "0.5rem",
                      borderRadius: 4,
                    }}
                  >
                    {preview}
                  </pre>
                  <form action={restoreSiteSettingsRevisionAction} style={{ marginTop: "0.5rem" }}>
                    <input type="hidden" name="revisionId" value={r.id} />
                    <button className="panel-btn" type="submit">
                      بازگردانی این revision
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}