import { eq } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { articles, cmsPages, cmsSitemapEntries } from "../../../db/schema";
import { isModuleEnabled } from "../../../lib/modules/registry";

export async function GET() {
  if (!(await isModuleEnabled("seo_cms"))) {
    return new Response("Not found", { status: 404 });
  }
  const db = getDb();
  if (!db) {
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
      { headers: { "Content-Type": "application/xml; charset=utf-8" } }
    );
  }
  const pages = await db
    .select()
    .from(cmsPages)
    .where(eq(cmsPages.status, "published"));
  const posts = await db
    .select()
    .from(articles)
    .where(eq(articles.status, "published"));
  const extra = await db.select().from(cmsSitemapEntries);
  const urls = [
    ...pages.map(
      (p) =>
        `<url><loc>/portrait-cms/pages/${encodeURIComponent(p.slug)}</loc></url>`
    ),
    ...posts.map(
      (a) =>
        `<url><loc>/portrait-cms/articles/${encodeURIComponent(a.slug)}</loc></url>`
    ),
    ...extra.map((e) => `<url><loc>${e.path}</loc></url>`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}