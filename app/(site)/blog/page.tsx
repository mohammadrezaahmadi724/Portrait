import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "مقالات | Portrait" };

export default function BlogPage() {
  return (
    <SiteLayout headerPageId="blog" footerPageId="team">
      <LegacyStyleOneMain pageId="blog" />
    </SiteLayout>
  );
}