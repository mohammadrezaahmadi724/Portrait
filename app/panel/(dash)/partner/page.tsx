import { guardPanelPage } from "../../../../lib/panel/page-access";
import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { partnerApps, userApiTokenRequests } from "../../../../db/schema";
import { approveTokenRequest } from "./actions";

export default async function PartnerAdminPage() {
  await guardPanelPage("partner_api");
  const db = getDb();
  const partners = db ? await db.select().from(partnerApps) : [];
  const tokenReqs =
    db &&
    (await db
      .select()
      .from(userApiTokenRequests)
      .orderBy(desc(userApiTokenRequests.createdAt))
      .limit(20));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>API شریک و توکن کاربر</h2>
      <p className="panel-muted">
        پس از تأیید درخواست، توکن یک‌بار از{" "}
        <a href="/panel/api/partner/one-time-token" target="_blank" rel="noreferrer">
          /panel/api/partner/one-time-token
        </a>{" "}
        (فقط ادمین) قابل مشاهده است.
      </p>
      {!partners.length && <p className="panel-muted">شریک تعریف نشده است.</p>}
      <h3>درخواست توکن API کاربر</h3>
      {!tokenReqs?.length && <p className="panel-muted">درخواستی نیست.</p>}
      {tokenReqs?.map((r) => (
        <div key={r.id} className="panel-card">
          {r.status}
          {r.status === "pending" && (
            <form action={approveTokenRequest}>
              <input type="hidden" name="id" value={r.id} />
              <button className="panel-btn" type="submit">
                تأیید و صدور
              </button>
            </form>
          )}
        </div>
      ))}
    </>
  );
}