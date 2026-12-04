import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "../../../../db/client";
import { shopCategories, shopProducts } from "../../../../db/schema";
import { formatPriceFrom } from "../../../../lib/portrait-shop/format-price";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { getSiteUrl } from "../../../../lib/site-url";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isModuleEnabled("store"))) notFound();
  const { slug } = await params;
  const db = getDb();
  if (!db) notFound();
  const cats = await db
    .select()
    .from(shopCategories)
    .where(and(eq(shopCategories.slug, slug), eq(shopCategories.enabled, true)))
    .limit(1);
  const category = cats[0];
  if (!category) notFound();

  const products = await db
    .select()
    .from(shopProducts)
    .where(
      and(eq(shopProducts.categoryId, category.id), eq(shopProducts.enabled, true))
    )
    .orderBy(asc(shopProducts.bestsellerRank));

  const bestsellers = products
    .filter((p) => p.bestsellerRank != null)
    .slice(0, 8);
  const groups = new Map<string, typeof products>();
  for (const p of products) {
    const g = p.topicGroup ?? "سایر";
    const arr = groups.get(g) ?? [];
    arr.push(p);
    groups.set(g, arr);
  }

  const canonical = `${getSiteUrl()}/portrait-shop/c/${category.slug}`;

  return (
    <>
      <link rel="canonical" href={canonical} />
      <h1 style={{ marginTop: 0 }}>{category.title}</h1>
      {category.introHtml && (
        <div dangerouslySetInnerHTML={{ __html: category.introHtml }} />
      )}
      {bestsellers.length > 0 && (
        <>
          <h2>پرفروش‌ها</h2>
          <div className="shop-grid">
            {bestsellers.map((p) => (
              <Link key={p.id} className="shop-card" href={`/portrait-shop/p/${p.slug}`}>
                {p.imageUrl && (
                  <img src={p.imageUrl} alt="" style={{ maxWidth: "100%", borderRadius: 6 }} />
                )}
                <strong>{p.title}</strong>
                <p className="shop-price">{formatPriceFrom(p)}</p>
              </Link>
            ))}
          </div>
        </>
      )}
      {[...groups.entries()].map(([group, items]) => (
        <section key={group} style={{ marginTop: "2rem" }}>
          <h2>{group}</h2>
          <div className="shop-grid">
            {items.map((p) => (
              <Link key={p.id} className="shop-card" href={`/portrait-shop/p/${p.slug}`}>
                {p.imageUrl && (
                  <img src={p.imageUrl} alt="" style={{ maxWidth: "100%", borderRadius: 6 }} />
                )}
                <strong>{p.title}</strong>
                <p className="shop-price">{formatPriceFrom(p)}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
      {products.length === 0 && <p className="shop-muted">محصولی در این دسته نیست.</p>}
    </>
  );
}