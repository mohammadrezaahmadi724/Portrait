import Link from "next/link";
import { PANEL_NAV_SECTIONS, panelNavBySection } from "./nav";

export function PanelSidebarNav({ enabledKeys }: { enabledKeys: string[] }) {
  const enabled = new Set(enabledKeys);
  const grouped = panelNavBySection(enabled);

  return (
    <nav className="panel-nav panel-nav-grouped">
      {PANEL_NAV_SECTIONS.map((section) => {
        const items = grouped.get(section) ?? [];
        if (!items.length) return null;
        return (
          <div key={section} className="panel-nav-section">
            <p className="panel-nav-section-title">{section}</p>
            {items.map((item) => (
              <Link key={`${section}:${item.href}:${item.label}`} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}