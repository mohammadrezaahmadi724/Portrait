import type { ReactNode } from "react";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";

export function PortraitShopShell({ children }: { children: ReactNode }) {
  const headerHtml = renderPortraitHeaderHtml("index");
  const footerHtml = renderPortraitFooterHtml("index", false);
  return (
    <div className="portrait-shop ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets />
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div className="shop-wrap">{children}</div>
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
    </div>
  );
}