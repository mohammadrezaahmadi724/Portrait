import type { ReactNode } from "react";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";
import { PortraitMobileNavScript } from "./mobile-nav-script";

export function SitePublicShell({
  children,
  headerPageId = "index",
  loginHref = "/login",
}: {
  children: ReactNode;
  headerPageId?: "index" | "about" | "team" | "service" | "project";
  loginHref?: string;
}) {
  const headerHtml = renderPortraitHeaderHtml(headerPageId, { loginHref });
  const footerHtml = renderPortraitFooterHtml("index", false);
  return (
    <div className="ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets />
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <main>{children}</main>
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
      <PortraitMobileNavScript />
    </div>
  );
}