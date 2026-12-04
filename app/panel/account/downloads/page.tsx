import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import {
  shopDownloadAssets,
  shopOrderItems,
  shopOrders,
  shopProducts,
} from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { buildSignedDownloadUrl } from "../../../../lib/downloads/signed-url";
import { getSiteUrl } from "../../../../lib/site-url";

export default async function CustomerDownloadsPage() {
  const user = await guardCustomerPortal("store");
  const db = getDb();
  if (!db) {
    return (
      <>
        <h2 style={{ marginTop: 0 }}>دانلودها</h2>
        <p className="panel-muted">دیتابیس تنظیم نشده است.</p>
      </>
    );
  }
  const rows = await db
    .select({ asset: shopDownloadAssets, product: shopProducts })
    .from(shopDownloadAssets)
    .innerJoin(shopProducts, eq(shopProducts.id, shopDownloadAssets.productId))
    .innerJoin(shopOrderItems, eq(shopOrderItems.productId, shopProducts.id))
    .innerJoin(shopOrders, eq(shopOrders.id, shopOrderItems.orderId))
    .where(
      and(
        eq(shopOrders.userId, user.id),
        inArray(shopOrders.status, ["paid", "completed", "fulfillment"])
      )
    );

  const site = getSiteUrl();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>دانلودها</h2>
      {rows.length === 0 && (
        <p className="panel-muted">دانلود آماده‌ای نیست.</p>
      )}
      {rows.map(({ asset, product }) => {
        const url = buildSignedDownloadUrl(asset.id, user.id, site);
        return (
          <div key={asset.id} className="panel-card">
            <strong>{product.title}</strong>
            <p>{asset.fileName}</p>
            {url ? (
              <a href={url}>دانلود</a>
            ) : (
              <p className="panel-muted">DOWNLOAD_SIGNING_SECRET تنظیم نشده</p>
            )}
          </div>
        );
      })}
    </>
  );
}