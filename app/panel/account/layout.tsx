import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CUSTOMER_NAV } from "../../../lib/panel/customer-nav";
import { guardCustomerPortal } from "../../../lib/panel/customer-access";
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
  await guardCustomerPortal("customer_portal");

  return (
    <PortraitAccountShell>
      <div className="customer-portal-grid">
        <aside className="panel-sidebar portrait-account-sidebar">
          <h1>پنل مشتری</h1>
          <nav className="panel-nav">
            {CUSTOMER_NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="panel-main portrait-account-main">{children}</main>
      </div>
    </PortraitAccountShell>
  );
}