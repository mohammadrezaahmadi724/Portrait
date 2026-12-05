import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { ContactBreadcrumb } from "../../../../lib/cms-site/contact-public-ui";
import {
  loadPublicArticleBySlug,
  loadPublishedArticleSlugs,
} from "../../../../lib/cms-site/load-articles-public";
import { LegacyHtmlBlock } from "../../../../lib/site-html/parse-html-to-react";
import { getSiteUrl } from "../../../../lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await loadPublishedArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  if (!article) return { title: "مقاله | Portrait" };
  const base = getSiteUrl();
  const canonical = article.canonicalUrl ?? `${base}/blog/${article.slug}`;
  return {
    title: article.seoTitle ?? `${article.title} | Portrait`,
    description: article.seoDescription ?? article.excerpt,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.seoDescription ?? article.excerpt,
      url: canonical,
    },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await loadPublicArticleBySlug(slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt?.toISOString(),
  };

  return (
    <SiteLayout headerPageId="blog-details" footerPageId="team">
      <ContactBreadcrumb title={article.title} />
      <section className="blog-details pt-150 pb-150">
        <div className="container">
          <h1 className="visually-hidden">{article.title}</h1>
          <h2 className="breadcrumb__title">{article.title}</h2>
          {article.bodyHtml ? (
            <LegacyHtmlBlock html={article.bodyHtml} />
          ) : (
            <p>داده‌ای نیست</p>
          )}
          <p className="mt-40">
            <Link href="/blog">بازگشت به مقالات</Link>
          </p>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </SiteLayout>
  );
}