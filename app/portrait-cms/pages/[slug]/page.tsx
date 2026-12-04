import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { cmsPages } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  if (!db) {
    return { title: "Portrait CMS", robots: { index: false } };
  }
  const rows = await db
    .select()
    .from(cmsPages)
    .where(eq(cmsPages.slug, slug))
    .limit(1);
  const page = rows[0];
  if (!page || page.status !== "published") {
    return { title: "Portrait CMS", robots: { index: false, follow: false } };
  }
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || undefined,
    alternates: {
      canonical:
        page.canonicalUrl ||
        `/portrait-cms/pages/${encodeURIComponent(slug)}`,
    },
  };
}

export default async function PortraitCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isModuleEnabled("cms_pages"))) {
    notFound();
  }
  const { slug } = await params;
  const db = getDb();
  if (!db) {
    notFound();
  }
  const rows = await db
    .select()
    .from(cmsPages)
    .where(eq(cmsPages.slug, slug))
    .limit(1);
  const page = rows[0];
  if (!page || page.status !== "published") {
    notFound();
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Portrait CMS",
        item: "/portrait-cms",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: page.title,
        item: `/portrait-cms/pages/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <article dangerouslySetInnerHTML={{ __html: page.bodyHtml }} />
    </>
  );
}