import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CUSTOMER_NAV } from "../../../lib/panel/customer-nav";
import { guardCustomerPortal } from "../../../lib/panel/customer-access";
import { countUnreadNotifications } from "../../../lib/notifications/unread-count";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { PortraitAccountShell } from "../../../lib/portrait-chrome/account-shell";
import "./account-portrait.css";

export default async function CustomerPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login");
  }
  if (user.role !== "customer") {
    redirect("/panel");
  }
  const portalUser = await guardCustomerPortal("customer_portal");
  const unread = await countUnreadNotifications(portalUser.id);

  return (
    <PortraitAccountShell>
      <div className="customer-portal-grid">
        <aside className="panel-sidebar portrait-account-sidebar">
          <h1>پنل مشتری</h1>
          <button type="button" className="panel-btn panel-nav-toggle" id="account-nav-toggle">
            منوی حساب
          </button>
          <nav className="panel-nav" id="account-nav">
            {CUSTOMER_NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
                {item.href === "/panel/account/notifications" && unread > 0
                  ? ` (${unread})`
                  : ""}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="panel-main portrait-account-main">{children}</main>
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var b=document.getElementById('account-nav-toggle');var n=document.getElementById('account-nav');if(b&&n)b.addEventListener('click',function(){n.classList.toggle('is-open');});})();`,
        }}
        suppressHydrationWarning
      />
    </PortraitAccountShell>
  );
}