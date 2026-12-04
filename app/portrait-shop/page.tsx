import Link from "next/link";
import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopCategories } from "../../db/schema";
import { isModuleEnabled } from "../../lib/modules/registry";
import { notFound } from "next/navigation";

export default async function PortraitShopHome() {
  if (!(await isModuleEnabled("store"))) {
    notFound();
  }
  const db = getDb();
  const categories = db
    ? await db
        .select()
        .from(shopCategories)
        .where(eq(shopCategories.enabled, true))
        .orderBy(shopCategories.sortOrder)
    : [];

  return (
    <>
      <h1 style={{ marginTop: 0 }}>فروشگاه Portrait</h1>
      <p className="shop-muted">صفحات عمومی — تا تأیید بصری noindex.</p>
      {categories.length === 0 ? (
        <p className="shop-muted">دسته‌ای تعریف نشده است.</p>
      ) : (
        <div className="shop-grid">
          {categories.map((c) => (
            <Link key={c.id} className="shop-card" href={`/portrait-shop/c/${c.slug}`}>
              <strong>{c.title}</strong>
              {c.introHtml && (
                <p
                  className="shop-muted"
                  dangerouslySetInnerHTML={{ __html: c.introHtml.slice(0, 160) }}
                />
              )}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}