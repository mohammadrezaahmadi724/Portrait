import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { TeamPageMain } from "../../../lib/site-public/generated/team/page-main";

export const metadata: Metadata = { title: "تیم ما | Portrait" };

export default function TeamPage() {
  return (
    <SiteLayout headerPageId="team" footerPageId="team">
      <h1 className="visually-hidden">تیم ما</h1>
      <TeamPageMain />
    </SiteLayout>
  );
}