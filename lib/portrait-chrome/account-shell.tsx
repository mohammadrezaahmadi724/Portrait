import type { ReactNode } from "react";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";
import { PortraitMobileNavScript } from "./mobile-nav-script";

export function PortraitAccountShell({ children }: { children: ReactNode }) {
  const headerHtml = renderPortraitHeaderHtml("index");
  const footerHtml = renderPortraitFooterHtml("index", false);
  return (
    <div className="portrait-account ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets />
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div className="portrait-account-inner">{children}</div>
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
      <PortraitMobileNavScript />
    </div>
  );
}