import type { ReactNode } from "react";
import Link from "next/link";
import { PANEL_NAV } from "../../../lib/panel/nav";
import { listModules } from "../../../lib/modules/registry";
import { databaseStatusMessage } from "../../../lib/panel/auth-context";
import { guardPanelPage } from "../../../lib/panel/page-access";
import { PanelLogoutForm } from "../../../lib/panel/panel-logout-form";

export default async function PanelDashLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await guardPanelPage("auth_temp");

  const dbNote = databaseStatusMessage();
  const modules = await listModules();
  const enabled = new Set(modules.filter((m) => m.enabled).map((m) => m.key));

  return (
    <>
      <aside className="panel-sidebar">
        <h1>Portrait Panel</h1>
        <nav className="panel-nav">
          {PANEL_NAV.filter((item) => enabled.has(item.moduleKey)).map(
            (item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            )
          )}
        </nav>
        <div className="panel-sidebar-foot">
          <p className="panel-muted panel-sidebar-user" title={user.email}>
            {user.displayName?.trim() || user.email} — {user.role}
          </p>
          <PanelLogoutForm />
          {user.role === "customer" ? null : (
            <Link href="/" className="panel-sidebar-home">
              سایت عمومی
            </Link>
          )}
        </div>
        <p className="panel-muted" style={{ marginTop: "0.75rem", fontSize: "0.75rem" }}>
          ورود موقت — نه قفل Auth نهایی
        </p>
      </aside>
      <main className="panel-main">
        {dbNote && <div className="panel-warn">{dbNote}</div>}
        {children}
      </main>
    </>
  );
}