import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { ServiceDetailsPageMain } from "../../../../lib/site-public/generated/service-details/page-main";

export const metadata: Metadata = { title: "جزئیات خدمت | Portrait" };

export default async function ServiceDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  if (slug?.trim()) {
    redirect(`/service/${encodeURIComponent(slug.trim())}`);
  }
  return (
    <SiteLayout headerPageId="service-details" footerPageId="team">
      <h1 className="visually-hidden">جزئیات خدمت</h1>
      <ServiceDetailsPageMain />
    </SiteLayout>
  );
}