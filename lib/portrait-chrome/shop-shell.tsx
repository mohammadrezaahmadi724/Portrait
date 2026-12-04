import type { ReactNode } from "react";
import Script from "next/script";
import { PortraitTemplateAssets } from "./assets-head";
import { renderPortraitFooterHtml, renderPortraitHeaderHtml } from "./render-chrome";

export function PortraitShopShell({ children }: { children: ReactNode }) {
  const headerHtml = renderPortraitHeaderHtml("about");
  const footerHtml = renderPortraitFooterHtml("about", false);
  return (
    <div className="portrait-shop ai-agency" dir="rtl" lang="fa">
      <PortraitTemplateAssets />
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div className="shop-wrap">{children}</div>
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
      <Script src="/assets/js/jquery-3.7.1.min.js" strategy="afterInteractive" />
      <Script src="/assets/js/bootstrap.bundle.min.js" strategy="afterInteractive" />
      <Script src="/assets/js/main.js" strategy="afterInteractive" />
    </div>
  );
}