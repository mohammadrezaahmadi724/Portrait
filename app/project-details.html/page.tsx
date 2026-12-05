import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { ContactBreadcrumb } from "../../lib/cms-site/contact-public-ui";
import { loadPublicCmsProjectBySlug } from "../../lib/cms-site/load-cms-project";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import { ProjectDetailsBody } from "../../lib/cms-site/sections/project-details-sections";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}): Promise<Metadata> {
  const { slug } = await searchParams;
  const page = await loadCmsSitePage("/project-details.html");
  const project = await loadPublicCmsProjectBySlug(slug);
  return {
    title:
      project?.seoTitle ??
      project?.title ??
      page?.seoTitle ??
      page?.title ??
      "جزئیات پروژه | Portrait",
    description: project?.seoDescription ?? project?.summary ?? page?.seoDescription ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function ProjectDetailsHtmlPage({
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
    <SitePublicShell headerPageId="project" loginHref="/login">
      <ContactBreadcrumb title={title} />
      <ProjectDetailsBody project={project} />
    </SitePublicShell>
  );
}