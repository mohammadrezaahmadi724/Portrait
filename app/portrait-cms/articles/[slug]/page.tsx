import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { articles } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  if (!db) {
    return { robots: { index: false } };
  }
  const rows = await db
    .select()
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1);
  const article = rows[0];
  if (!article || article.status !== "published") {
    return { robots: { index: false, follow: false } };
  }
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt || undefined,
    alternates: {
      canonical:
        article.canonicalUrl ||
        `/portrait-cms/articles/${encodeURIComponent(slug)}`,
    },
  };
}

export default async function PortraitCmsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isModuleEnabled("cms_articles"))) {
    notFound();
  }
  const { slug } = await params;
  const db = getDb();
  if (!db) {
    notFound();
  }
  const rows = await db
    .select()
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1);
  const article = rows[0];
  if (!article || article.status !== "published") {
    notFound();
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "مقالات CMS",
        item: "/portrait-cms/articles",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: article.title,
        item: `/portrait-cms/articles/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <article>
        <h1>{article.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
      </article>
    </>
  );
}