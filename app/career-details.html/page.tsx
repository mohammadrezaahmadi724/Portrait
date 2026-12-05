import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { ContactBreadcrumb } from "../../lib/cms-site/contact-public-ui";
import { loadCmsCareerJobBySlug } from "../../lib/cms-site/load-career-jobs";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import { CareerDetailsBody } from "../../lib/cms-site/sections/career-details-sections";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await searchParams;
  const page = await loadCmsSitePage("/career-details.html");
  const job = await loadCmsCareerJobBySlug(slug);
  return {
    title:
      job?.title ??
      page?.seoTitle ??
      page?.title ??
      "جزئیات فرصت شغلی | Portrait",
    description: page?.seoDescription ?? job?.intro ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function CareerDetailsHtmlPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  const [page, job] = await Promise.all([
    loadCmsSitePage("/career-details.html"),
    loadCmsCareerJobBySlug(slug),
  ]);
  const title = job?.title ?? page?.title ?? "جزئیات فرصت شغلی";

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <ContactBreadcrumb title={title} />
      <CareerDetailsBody job={job} />
    </SitePublicShell>
  );
}