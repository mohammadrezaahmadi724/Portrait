import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { ServicePageMain } from "../../../lib/site-public/generated/service/page-main";

export const metadata: Metadata = { title: "خدمات | Portrait" };

export default function ServicePage() {
  return (
    <SiteLayout headerPageId="service" footerPageId="team">
      <h1 className="visually-hidden">خدمات</h1>
      <ServicePageMain />
    </SiteLayout>
  );
}