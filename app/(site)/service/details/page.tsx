import type { Metadata } from "next";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "جزئیات خدمت | Portrait" };

export default function ServiceDetailsLegacyPage() {
  return (
    <SiteLayout headerPageId="service-details" footerPageId="team">
      <LegacyStyleOneMain pageId="service-details" />
    </SiteLayout>
  );
}