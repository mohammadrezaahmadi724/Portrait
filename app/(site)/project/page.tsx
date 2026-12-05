import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { LegacyStyleOneMain } from "../../../lib/site-pages/legacy-main-section";

export const metadata: Metadata = { title: "پروژه‌ها | Portrait" };

export default function ProjectPage() {
  return (
    <SiteLayout>
      <LegacyStyleOneMain pageId="project" />
    </SiteLayout>
  );
}