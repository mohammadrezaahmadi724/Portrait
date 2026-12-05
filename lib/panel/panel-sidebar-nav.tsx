"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PANEL_NAV_SECTIONS, panelNavBySection } from "./nav";

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/panel") return pathname === "/panel";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PanelSidebarNav({ enabledKeys }: { enabledKeys: string[] }) {
  const pathname = usePathname() ?? "";
  const enabled = new Set(enabledKeys);
  const grouped = panelNavBySection(enabled);

  return (
    <nav className="px-nav" aria-label="منوی پنل">
      {PANEL_NAV_SECTIONS.map((section) => {
        const items = grouped.get(section) ?? [];
        if (!items.length) return null;
        return (
          <div key={section} className="px-nav-section">
            <p className="px-nav-section-title">{section}</p>
            {items.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={`${section}:${item.href}:${item.label}`}
                  href={item.href}
                  className={`px-nav-link${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}