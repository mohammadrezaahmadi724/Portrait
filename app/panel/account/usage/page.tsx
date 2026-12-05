import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { listActiveEntitlements } from "../../../../lib/entitlements/access";
import { formatTehranFa } from "../../../../lib/datetime/format-tehran-fa";

export default async function CustomerUsagePage() {
  const user = await guardCustomerPortal("customer_portal");
  const rows = await listActiveEntitlements(user.id);

  return (
    <>
      <h2 style={{ marginTop: 0 }}>مصرف من</h2>
      {!rows.length && <p className="panel-muted">داده‌ای نیست.</p>}
      {rows.map(({ grant, definition }) => (
        <div key={grant.id} className="panel-card">
          <strong>{definition.label}</strong>
          <p>
            سهمیه باقی‌مانده:{" "}
            {grant.quotaRemaining === null ? "نامحدود" : grant.quotaRemaining.toString()}
          </p>
          <p className="panel-muted">اعتبار تا: {formatTehranFa(grant.validUntil)}</p>
        </div>
      ))}
    </>
  );
}