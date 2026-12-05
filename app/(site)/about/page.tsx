import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { AboutPageMain } from "../../../lib/site-public/generated/about/page-main";

export const metadata: Metadata = { title: "درباره ما | Portrait" };

export default function AboutPage() {
  return (
    <SiteLayout headerPageId="about" footerPageId="team">
      <h1 className="visually-hidden">درباره ما</h1>
      <AboutPageMain />
    </SiteLayout>
  );
}