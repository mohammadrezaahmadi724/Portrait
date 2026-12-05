import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { ContactBreadcrumb } from "../../../../lib/cms-site/contact-public-ui";
import { loadPublicCmsProjectBySlug } from "../../../../lib/cms-site/load-cms-project";
import { loadPublishedCmsProjectSlugs } from "../../../../lib/cms-site/load-cms-projects-public";
import { LegacyHtmlBlock } from "../../../../lib/site-html/parse-html-to-react";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await loadPublishedCmsProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadPublicCmsProjectBySlug(slug);
  return { title: project?.title ?? "پروژه | Portrait" };
}

export default async function ProjectSlugPage({ params }: Props) {
  const { slug } = await params;
  const project = await loadPublicCmsProjectBySlug(slug);
  if (!project) notFound();
  const title = project.title;

  return (
    <SiteLayout headerPageId="project" footerPageId="team">
      <ContactBreadcrumb title={title} />
      <section className="project-details pt-150 pb-150">
        <div className="container">
          <h1 className="title">{title}</h1>
          {project.summary ? <p className="mb-30">{project.summary}</p> : null}
          {project.imageUrl ? (
            <img src={project.imageUrl} alt="" className="mb-40" width={800} height={450} />
          ) : null}
          {project.bodyHtml ? (
            <LegacyHtmlBlock html={project.bodyHtml} />
          ) : (
            <p>داده‌ای نیست</p>
          )}
          <p className="mt-40">
            <Link href="/project">بازگشت به پروژه‌ها</Link>
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}