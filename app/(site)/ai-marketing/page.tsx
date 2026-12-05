import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { AiMarketingPageMain } from "../../../lib/site-public/generated/ai-marketing/page-main";

export const metadata: Metadata = { title: "بازاریابی AI | Portrait" };

export default function AiMarketingPage() {
  return (
    <SiteLayout headerPageId="index" footerPageId="team">
      <h1 className="visually-hidden">بازاریابی AI</h1>
      <AiMarketingPageMain />
    </SiteLayout>
  );
}