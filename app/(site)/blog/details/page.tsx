import type { Metadata } from "next";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "جزئیات مقاله | Portrait" };

export default function BlogDetailsPage() {
  return (
    <SiteLayout headerPageId="blog-details" footerPageId="team">
      <LegacyStyleOneMain pageId="blog-details" />
    </SiteLayout>
  );
}