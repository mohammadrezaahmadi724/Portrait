import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CUSTOMER_NAV } from "../../../lib/panel/customer-nav";
import { guardCustomerPortal } from "../../../lib/panel/customer-access";
import { countUnreadNotifications } from "../../../lib/notifications/unread-count";
import { listModules } from "../../../lib/modules/registry";
import { PanelLogoutForm } from "../../../lib/panel/panel-logout-form";
import { PortraitAccountShell } from "../../../lib/portrait-chrome/account-shell";
import "./account-portrait.css";

export default async function CustomerPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const portalUser = await guardCustomerPortal("customer_portal");
  const unread = await countUnreadNotifications(portalUser.id);
  const modules = await listModules();
  const enabled = new Set(modules.filter((m) => m.enabled).map((m) => m.key));
  const navItems = CUSTOMER_NAV.filter((item) => enabled.has(item.moduleKey));

  return (
    <PortraitAccountShell>
      <div className="customer-portal-grid">
        <aside className="panel-sidebar portrait-account-sidebar">
          <h1>پنل مشتری</h1>
          <p className="panel-muted panel-sidebar-user" title={portalUser.email}>
            {portalUser.displayName?.trim() || portalUser.email}
          </p>
          <button type="button" className="panel-btn panel-nav-toggle" id="account-nav-toggle">
            منوی حساب
          </button>
          <nav className="panel-nav" id="account-nav">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
                {item.href === "/panel/account/notifications" && unread > 0
                  ? ` (${unread})`
                  : ""}
              </Link>
            ))}
          </nav>
          <div className="panel-sidebar-foot">
            <PanelLogoutForm />
            <Link href="/" className="panel-sidebar-home">
              بازگشت به سایت
            </Link>
          </div>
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