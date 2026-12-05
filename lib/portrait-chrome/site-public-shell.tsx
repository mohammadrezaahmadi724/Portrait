import type { ReactNode } from "react";
import { getSiteContactForPublic } from "../site-settings/load-contact";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";
import { PortraitMobileNavScript } from "./mobile-nav-script";

export async function SitePublicShell({
  children,
  headerPageId = "index",
  loginHref = "/login",
}: {
  children: ReactNode;
  headerPageId?:
    | "index"
    | "about"
    | "team"
    | "service"
    | "project"
    | "blog"
    | "blog-details"
    | "service-details";
  loginHref?: string;
}) {
  const contact = await getSiteContactForPublic();
  const headerHtml = renderPortraitHeaderHtml(headerPageId, { loginHref });
  const footerHtml = renderPortraitFooterHtml("index", false, { contact });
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