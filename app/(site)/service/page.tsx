import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "خدمات | Portrait" };

export default function ServicePage() {
  return (
    <SiteLayout headerPageId="service" footerPageId="team">
      <LegacyStyleOneMain pageId="service" />
    </SiteLayout>
  );
}