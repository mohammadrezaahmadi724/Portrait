import Link from "next/link";
import { guardCustomerPortal } from "../../../lib/panel/customer-access";
import { loadCustomerAccountSummary } from "../../../lib/panel/account-home-summary";
import { isModuleEnabled } from "../../../lib/modules/registry";

export default async function CustomerHomePage() {
  const user = await guardCustomerPortal("customer_portal");
  const summary = await loadCustomerAccountSummary(user.id);
  const storeOn = await isModuleEnabled("store");
  const walletOn = await isModuleEnabled("wallet");
  const ticketsOn = await isModuleEnabled("tickets");

  return (
    <>
      <h2 style={{ marginTop: 0 }}>حساب کاربری</h2>
      <section className="panel-card">
        <p style={{ margin: "0 0 0.35rem" }}>
          <strong>{user.displayName?.trim() || "کاربر"}</strong>
        </p>
        <p className="panel-muted" style={{ margin: 0 }}>
          {user.email}
        </p>
        <p className="panel-muted" style={{ margin: "0.5rem 0 0" }}>
          نقش: مشتری
        </p>
      </section>

      <h3>خلاصه</h3>
      <div className="account-summary-grid">
        {walletOn && (
          <div className="panel-card">
            <p className="panel-muted" style={{ marginTop: 0 }}>
              موجودی کیف پول
            </p>
            <p style={{ margin: 0, fontSize: "1.1rem" }}>
              {summary.walletRial !== null
                ? `${summary.walletRial.toString()} ریال`
                : "۰ ریال"}
            </p>
            <Link href="/panel/account/wallet">جزئیات کیف پول</Link>
          </div>
        )}
        {storeOn && (
          <>
            <div className="panel-card">
              <p className="panel-muted" style={{ marginTop: 0 }}>
                سفارش‌ها
              </p>
              <p style={{ margin: 0, fontSize: "1.1rem" }}>{summary.orderCount}</p>
              <Link href="/panel/account/orders">مشاهدهٔ سفارش‌ها</Link>
            </div>
            <div className="panel-card">
              <p className="panel-muted" style={{ marginTop: 0 }}>
                اشتراک‌ها
              </p>
              <p style={{ margin: 0, fontSize: "1.1rem" }}>
                {summary.activeSubscriptionCount}
              </p>
              <Link href="/panel/account/subscriptions">مدیریت اشتراک</Link>
            </div>
          </>
        )}
        {ticketsOn && (
          <div className="panel-card">
            <p className="panel-muted" style={{ marginTop: 0 }}>
              تیکت‌ها
            </p>
            <p style={{ margin: 0, fontSize: "1.1rem" }}>{summary.openTicketCount}</p>
            <Link href="/panel/account/tickets">پشتیبانی</Link>
          </div>
        )}
      </div>

      <h3>میانبرها</h3>
      <ul className="account-shortcuts">
        <li>
          <Link href="/panel/account/profile">پروفایل و اتصال تلگرام</Link>
        </li>
        <li>
          <Link href="/panel/account/notifications">اعلان‌ها</Link>
        </li>
        <li>
          <Link href="/panel/account/preferences">ترجیحات اطلاع‌رسانی</Link>
        </li>
      </ul>
    </>
  );
}