import type { ReactNode } from "react";
import { getSiteContactForPublic } from "../site-settings/load-contact";
import { PortraitTemplateAssets } from "../portrait-chrome/assets-head";
import { PortraitMobileNavScript } from "../portrait-chrome/mobile-nav-script";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export async function SiteLayout({
  children,
  variant = "pages",
}: {
  children: ReactNode;
  variant?: "index" | "pages";
}) {
  const contact = await getSiteContactForPublic();
  return (
    <div className="ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets variant={variant} />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter contact={contact} />
      <PortraitMobileNavScript />
    </div>
  );
}