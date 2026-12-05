import type { ReactNode } from "react";
import Link from "next/link";
import { PanelSidebarNav } from "../../../lib/panel/panel-sidebar-nav";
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
  const enabledKeys = modules.filter((m) => m.enabled).map((m) => m.key);

  return (
    <>
      <div className="px-banner" role="status">
        <strong>Portrait</strong> — پنل مدیریت · الهام از شل Executive Cloud
      </div>
      <div className="px-body">
      <aside className="px-sidebar">
        <div className="px-sidebar-brand">
          <h1>Portrait</h1>
          <p>پنل مدیریت و اجرایی</p>
        </div>
        <div className="px-sidebar-scroll">
          <PanelSidebarNav enabledKeys={enabledKeys} />
        </div>
        <div className="px-sidebar-foot">
          <p className="panel-sidebar-user" title={user.email}>
            {user.displayName?.trim() || user.email}
            <br />
            <span style={{ opacity: 0.85 }}>{user.role}</span>
          </p>
          <PanelLogoutForm />
          <Link href="/" className="panel-sidebar-home px-sidebar-home">
            بازگشت به سایت عمومی
          </Link>
        </div>
        <p className="px-sidebar-note">ورود موقت — نسخهٔ داخلی</p>
      </aside>
      <div className="px-main">
        <header className="px-header">
          <h2 className="px-header-title">مدیریت Portrait</h2>
          <span className="px-header-meta">ماژول‌های فعال: {enabledKeys.length}</span>
        </header>
        <main className="px-content panel-main">
          {dbNote && <div className="panel-warn">{dbNote}</div>}
          {children}
        </main>
      </div>
    </div>
    </>
  );
}