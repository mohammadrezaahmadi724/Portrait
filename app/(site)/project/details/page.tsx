import type { Metadata } from "next";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { ContactBreadcrumb } from "../../../../lib/cms-site/contact-public-ui";
import { loadPublicCmsProjectBySlug } from "../../../../lib/cms-site/load-cms-project";
import { loadCmsSitePage } from "../../../../lib/cms-site/load-page";
import { ProjectDetailsBody } from "../../../../lib/cms-site/sections/project-details-sections";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await searchParams;
  const project = await loadPublicCmsProjectBySlug(slug);
  return { title: project?.title ?? "جزئیات پروژه | Portrait" };
}

export default async function ProjectDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  const [page, project] = await Promise.all([
    loadCmsSitePage("/project-details.html"),
    loadPublicCmsProjectBySlug(slug),
  ]);
  const title = project?.title ?? page?.title ?? "جزئیات پروژه";

  return (
    <SiteLayout>
      <ContactBreadcrumb title={title} />
      <ProjectDetailsBody project={project} />
    </SiteLayout>
  );
}