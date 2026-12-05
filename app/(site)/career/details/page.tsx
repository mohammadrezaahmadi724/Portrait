import type { Metadata } from "next";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { ContactBreadcrumb } from "../../../../lib/cms-site/contact-public-ui";
import { loadCmsCareerJobBySlug } from "../../../../lib/cms-site/load-career-jobs";
import { loadCmsSitePage } from "../../../../lib/cms-site/load-page";
import { CareerDetailsBody } from "../../../../lib/cms-site/sections/career-details-sections";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await searchParams;
  const job = await loadCmsCareerJobBySlug(slug);
  return { title: job?.title ?? "جزئیات فرصت شغلی | Portrait" };
}

export default async function CareerDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  const [page, job] = await Promise.all([
    loadCmsSitePage("/career-details.html"),
    loadCmsCareerJobBySlug(slug),
  ]);
  const title = job?.title ?? page?.title ?? "جزئیات شغل";

  return (
    <SiteLayout>
      <ContactBreadcrumb title={title} />
      <CareerDetailsBody job={job} />
    </SiteLayout>
  );
}