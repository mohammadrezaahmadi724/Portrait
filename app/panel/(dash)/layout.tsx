import type { ReactNode } from "react";
import Link from "next/link";
import { PANEL_NAV } from "../../../lib/panel/nav";
import { listModules } from "../../../lib/modules/registry";
import { databaseStatusMessage } from "../../../lib/panel/auth-context";
import { guardPanelPage } from "../../../lib/panel/page-access";

export default async function PanelDashLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await guardPanelPage("customers_staff");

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
        <p className="panel-muted" style={{ marginTop: "1.5rem" }}>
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