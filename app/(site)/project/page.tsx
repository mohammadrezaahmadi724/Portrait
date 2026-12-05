import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { ProjectPageMain } from "../../../lib/site-public/generated/project/page-main";

export const metadata: Metadata = { title: "پروژه‌ها | Portrait" };

export default function ProjectPage() {
  return (
    <SiteLayout headerPageId="project" footerPageId="team">
      <h1 className="visually-hidden">پروژه‌ها</h1>
      <ProjectPageMain />
    </SiteLayout>
  );
}