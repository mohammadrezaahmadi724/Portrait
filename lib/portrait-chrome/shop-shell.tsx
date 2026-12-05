import type { ReactNode } from "react";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";
import { PortraitMobileNavScript } from "./mobile-nav-script";

export function PortraitShopShell({ children }: { children: ReactNode }) {
  const headerHtml = renderPortraitHeaderHtml("about");
  const footerHtml = renderPortraitFooterHtml("about", false);
  return (
    <div className="portrait-shop ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets />
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div className="shop-wrap">{children}</div>
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
      <PortraitMobileNavScript />
    </div>
  );
}