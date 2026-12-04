import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "../../../../db/client";
import { shopCategories, shopPlans, shopProducts } from "../../../../db/schema";
import { buildTocFromHtml, injectHeadingIds } from "../../../../lib/portrait-shop/toc";
import { formatPriceFrom } from "../../../../lib/portrait-shop/format-price";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { getSiteUrl } from "../../../../lib/site-url";
import { safeJsonLdStringify } from "../../../../lib/portrait-shop/json-ld";
import { randomUUID } from "crypto";
import { startCheckout } from "./actions";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isModuleEnabled("store"))) notFound();
  const { slug } = await params;
  const db = getDb();
  if (!db) notFound();
  const rows = await db
    .select({ product: shopProducts, category: shopCategories })
    .from(shopProducts)
    .innerJoin(shopCategories, eq(shopCategories.id, shopProducts.categoryId))
    .where(and(eq(shopProducts.slug, slug), eq(shopProducts.enabled, true)))
    .limit(1);
  const row = rows[0];
  if (!row) notFound();
  const { product, category } = row;
  const plans = await db
    .select()
    .from(shopPlans)
    .where(and(eq(shopPlans.productId, product.id), eq(shopPlans.enabled, true)))
    .orderBy(asc(shopPlans.sortOrder));

  const body = product.bodyHtml ?? "";
  const toc = buildTocFromHtml(body);
  const bodyWithIds = injectHeadingIds(body);
  const site = getSiteUrl();
  const canonical = `${site}/portrait-shop/p/${product.slug}`;
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.summary ?? "",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: product.currency === "USD" ? "USD" : "IRR",
      lowPrice: plans[0]?.priceAmount?.toString() ?? product.priceAmount.toString(),
    },
  };
  const checkoutNonce = randomUUID();
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "فروشگاه", item: `${site}/portrait-shop` },
      {
        "@type": "ListItem",
        position: 2,
        name: category.title,
        item: `${site}/portrait-shop/c/${category.slug}`,
      },
      { "@type": "ListItem", position: 3, name: product.title, item: canonical },
    ],
  };

  return (
    <>
      <link rel="canonical" href={canonical} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(productSchema) }}
      />
      <nav className="shop-muted" aria-label="breadcrumb">
        <a href="/portrait-shop">فروشگاه</a> /{" "}
        <a href={`/portrait-shop/c/${category.slug}`}>{category.title}</a> / {product.title}
      </nav>
      <h1 style={{ marginTop: "0.5rem" }}>{product.title}</h1>
      <p className="shop-price">{formatPriceFrom(product)}</p>
      {plans.length > 0 && (
        <section style={{ margin: "1.5rem 0" }}>
          <h2>پلن و مدت</h2>
          <ul>
            {plans.map((pl) => (
              <li key={pl.id}>
                {pl.name}
                {pl.durationDays != null ? ` — ${pl.durationDays} روز` : ""}
                {" — "}
                {pl.accountDeliveryType === "buyer_email_activation"
                  ? "فعال‌سازی روی ایمیل خریدار"
                  : "ازپیش‌ساخته"}
                {" — "}
                <span className="shop-price">
                  {formatPriceFrom({
                    currency: pl.currency,
                    priceAmount: pl.priceAmount,
                    priceIrrComputed: product.priceIrrComputed,
                  })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="panel-card" style={{ margin: "1.5rem 0" }}>
        <h2>خرید</h2>
        <form action={startCheckout}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="checkoutNonce" value={checkoutNonce} />
          {plans.length > 0 && (
            <p>
              <label>
                پلن
                <br />
                <select name="planId" required defaultValue={plans[0]?.id}>
                  {plans.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name}
                    </option>
                  ))}
                </select>
              </label>
            </p>
          )}
          {product.productType === "template" && (
            <p>
              <label>
                دامنه
                <br />
                <input name="domain" placeholder="example.com" />
              </label>
            </p>
          )}
          <p>
            <label>
              روش پرداخت
              <br />
              <select name="paymentMethod" defaultValue="zarinpal">
                <option value="zarinpal">زرین‌پال</option>
                <option value="wallet">کیف پول</option>
              </select>
            </label>
          </p>
          <button type="submit">ثبت سفارش و پرداخت</button>
        </form>
      </section>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        {toc.length > 0 && (
          <aside style={{ minWidth: 200 }}>
            <h2>فهرست</h2>
            <ul>
              {toc.map((t) => (
                <li key={t.id} style={{ marginRight: t.level === 3 ? "1rem" : 0 }}>
                  <a href={`#${t.id}`}>{t.title}</a>
                </li>
              ))}
            </ul>
          </aside>
        )}
        <article style={{ flex: 1, minWidth: 280 }}>
          {bodyWithIds ? (
            <div dangerouslySetInnerHTML={{ __html: bodyWithIds }} />
          ) : (
            <p className="shop-muted">توضیحات محصول هنوز ثبت نشده است.</p>
          )}
        </article>
      </div>
    </>
  );
}