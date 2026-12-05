import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { ContactBreadcrumb } from "../../lib/cms-site/contact-public-ui";
import { loadCmsCareerJobs } from "../../lib/cms-site/load-career-jobs";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import {
  CareerGallerySection,
  CareerHiringProcessSection,
  CareerJobSection,
} from "../../lib/cms-site/sections/career-sections";

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadCmsSitePage("/career.html");
  return {
    title: page?.seoTitle ?? page?.title ?? "فرصت‌های شغلی | Portrait",
    description: page?.seoDescription ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function CareerHtmlPage() {
  const [page, jobs] = await Promise.all([loadCmsSitePage("/career.html"), loadCmsCareerJobs()]);
  const title = page?.title ?? "فرصت‌های شغلی";
  const sections = page?.sections ?? [];

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <ContactBreadcrumb title={title} />
      <CareerGallerySection sections={sections} />
      <CareerHiringProcessSection sections={sections} />
      <CareerJobSection sections={sections} jobs={jobs} />
    </SitePublicShell>
  );
}