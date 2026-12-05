import type { Metadata } from "next";
import { SiteLayout } from "../../lib/site-chrome/site-layout";
import { IndexPageMain } from "../../lib/site-public/generated/index/page-main";

export const metadata: Metadata = {
  title: "Portrait | آژانس هوش مصنوعی",
};

export default function HomePage() {
  return (
    <SiteLayout variant="index" headerPageId="index" footerPageId="team" footerWow>
      <h1 className="visually-hidden">Portrait — آژانس هوش مصنوعی</h1>
      <IndexPageMain />
    </SiteLayout>
  );
}