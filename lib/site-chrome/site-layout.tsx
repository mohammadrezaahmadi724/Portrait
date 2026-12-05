import type { ReactNode } from "react";
import { PortraitTemplateAssets } from "../portrait-chrome/assets-head";
import { PortraitMobileNavScript } from "../portrait-chrome/mobile-nav-script";
import { PortraitAfterHydration } from "../portrait-chrome/after-hydration";
import { PortraitCriticalHeroStyle } from "../portrait-chrome/critical-hero-style";
import { PortraitTemplateScripts } from "../portrait-chrome/template-scripts";
import type { LegacyStyleOnePageId } from "../site-pages/style-one-page-id";
import { FaithfulSiteFooter } from "./faithful-footer";
import { FaithfulSiteHeader } from "./faithful-header";

export async function SiteLayout({
  children,
  variant = "pages",
  headerPageId = "index",
  footerPageId = "team",
  footerWow = false,
}: {
  children: ReactNode;
  variant?: "index" | "pages";
  headerPageId?: LegacyStyleOnePageId;
  footerPageId?: LegacyStyleOnePageId;
  footerWow?: boolean;
}) {
  return (
    <div className="ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets variant={variant} />
      {variant === "index" ? <PortraitCriticalHeroStyle /> : null}
      <div className="xb-backtotop">
        <a href="#" className="scroll">
          <i className="far fa-arrow-up" />
        </a>
      </div>
      <div className="body_wrap o-clip">
        <FaithfulSiteHeader pageId={headerPageId} />
        <main>{children}</main>
        <FaithfulSiteFooter pageId={footerPageId} footerWow={footerWow} />
      </div>
      <PortraitMobileNavScript />
      <PortraitAfterHydration />
      <PortraitTemplateScripts rtlExtra={variant} />
    </div>
  );
}