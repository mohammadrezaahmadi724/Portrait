import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { articles } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export type PublicArticle = {
  slug: string;
  title: string;
  excerpt: string;
  bodyHtml: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  publishedAt: Date | null;
};

export async function loadPublicArticlesPage(page: number, pageSize = 9) {
  if (!(await isModuleEnabled("cms_articles"))) {
    return { items: [] as PublicArticle[], total: 0 };
  }
  const db = getDb();
  if (!db) return { items: [], total: 0 };
  const offset = Math.max(0, (page - 1) * pageSize);
  const where = eq(articles.status, "published");
  const [rows, countRow] = await Promise.all([
    db
      .select()
      .from(articles)
      .where(where)
      .orderBy(desc(articles.publishedAt), desc(articles.updatedAt))
      .limit(pageSize)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles)
      .where(where),
  ]);
  const items: PublicArticle[] = rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    bodyHtml: r.bodyHtml ?? "",
    seoTitle: r.seoTitle,
    seoDescription: r.seoDescription,
    canonicalUrl: r.canonicalUrl,
    publishedAt: r.publishedAt,
  }));
  return { items, total: countRow[0]?.count ?? 0 };
}

export async function loadPublicArticleBySlug(slug: string | undefined) {
  const normalized = slug?.trim();
  if (!normalized || !(await isModuleEnabled("cms_articles"))) return null;
  const db = getDb();
  if (!db) return null;
  const [row] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, normalized), eq(articles.status, "published")))
    .limit(1);
  if (!row) return null;
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? "",
    bodyHtml: row.bodyHtml ?? "",
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    canonicalUrl: row.canonicalUrl,
    publishedAt: row.publishedAt,
  } satisfies PublicArticle;
}

export async function loadPublishedArticleSlugs(): Promise<string[]> {
  if (!(await isModuleEnabled("cms_articles"))) return [];
  const db = getDb();
  if (!db) return [];
  const rows = await db
    .select({ slug: articles.slug })
    .from(articles)
    .where(eq(articles.status, "published"));
  return rows.map((r) => r.slug);
}