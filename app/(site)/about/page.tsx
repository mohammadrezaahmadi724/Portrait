import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "درباره ما | Portrait" };

export default function AboutPage() {
  return (
    <SiteLayout headerPageId="about" footerPageId="team">
      <LegacyStyleOneMain pageId="about" />
    </SiteLayout>
  );
}