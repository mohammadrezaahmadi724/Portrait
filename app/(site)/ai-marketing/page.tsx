import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { extractPageSourceMainHtml } from "../../../lib/site-pages/extract-main-html";

export const metadata: Metadata = { title: "بازاریابی AI | Portrait" };

export default function AiMarketingPage() {
  const html = extractPageSourceMainHtml("ai-marketing.html");
  return (
    <SiteLayout>
      <div className="legacy-style-one-main" dangerouslySetInnerHTML={{ __html: html }} />
    </SiteLayout>
  );
}