import type { Metadata } from "next";
import { SiteLayout } from "../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = {
  title: "Portrait | آژانس هوش مصنوعی",
};

export default function HomePage() {
  return (
    <SiteLayout variant="index" headerPageId="index" footerPageId="team" footerWow>
      <LegacyStyleOneMain pageId="index" />
    </SiteLayout>
  );
}