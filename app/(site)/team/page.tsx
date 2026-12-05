import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "تیم ما | Portrait" };

export default function TeamPage() {
  return (
    <SiteLayout headerPageId="team" footerPageId="team">
      <LegacyStyleOneMain pageId="team" />
    </SiteLayout>
  );
}