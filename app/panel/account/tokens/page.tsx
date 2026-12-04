import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import {
  shopOrderItems,
  shopOrders,
  templateActivationTokens,
  userApiTokenRequests,
} from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { requestApiToken } from "./actions";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { TemplateTokenReveal } from "./template-token-reveal";

export default async function CustomerTokensPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(userApiTokenRequests)
      .where(eq(userApiTokenRequests.userId, user.id))
      .orderBy(desc(userApiTokenRequests.createdAt))
      .limit(20));

  const templateModule = await isModuleEnabled("template_activation_token");
  const templateRows =
    db && templateModule
      ? await db
          .select({
            id: templateActivationTokens.id,
            domain: templateActivationTokens.domain,
            createdAt: templateActivationTokens.createdAt,
            plainShownAt: templateActivationTokens.plainShownAt,
          })
          .from(templateActivationTokens)
          .innerJoin(
            shopOrderItems,
            eq(shopOrderItems.id, templateActivationTokens.orderItemId)
          )
          .innerJoin(shopOrders, eq(shopOrders.id, shopOrderItems.orderId))
          .where(eq(shopOrders.userId, user.id))
          .orderBy(desc(templateActivationTokens.createdAt))
          .limit(50)
      : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>توکن‌ها</h2>
      <section className="panel-card">
        <h3>توکن API</h3>
        <form action={requestApiToken}>
          <button className="panel-btn" type="submit">
            درخواست توکن API
          </button>
        </form>
        {!rows?.length && <p className="panel-muted">درخواستی ثبت نشده است.</p>}
        {rows?.map((r) => (
          <div key={r.id}>
            {r.status} — {r.createdAt.toISOString().slice(0, 10)}
          </div>
        ))}
      </section>
      {templateModule && (
        <section className="panel-card">
          <h3>توکن فعال‌سازی قالب</h3>
          {templateRows.length === 0 && (
            <p className="panel-muted">داده‌ای نیست.</p>
          )}
          {templateRows.map((t) => (
            <div key={t.id} style={{ marginBottom: "0.75rem" }}>
              <div>
                {t.domain} — {t.createdAt.toISOString().slice(0, 10)}
                {t.plainShownAt ? " (نمایش داده شده)" : ""}
              </div>
              {!t.plainShownAt && <TemplateTokenReveal tokenId={t.id} domain={t.domain} />}
            </div>
          ))}
        </section>
      )}
    </>
  );
}