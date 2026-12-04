import { createHmac, timingSafeEqual } from "crypto";
import { and, eq, gt, inArray } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopDownloadAssets,
  shopDownloadLogs,
  shopOrders,
  shopOrderItems,
  shopProducts,
  shopSubscriptions,
} from "../../db/schema";

const TTL_SEC = 900;

function secret(): string | null {
  const s = process.env.DOWNLOAD_SIGNING_SECRET?.trim();
  return s && s.length >= 16 ? s : null;
}

export function signDownloadToken(assetId: string, userId: string, exp: number): string | null {
  const sec = secret();
  if (!sec) return null;
  const body = `${assetId}.${userId}.${exp}`;
  const sig = createHmac("sha256", sec).update(body).digest("hex");
  return `${body}.${sig}`;
}

export function verifyDownloadToken(token: string): { assetId: string; userId: string } | null {
  const sec = secret();
  if (!sec) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [assetId, userId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!assetId || !userId || !exp || exp < Math.floor(Date.now() / 1000)) return null;
  const body = `${assetId}.${userId}.${exp}`;
  const expected = createHmac("sha256", sec).update(body).digest("hex");
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  return { assetId, userId };
}

export async function userMayDownloadAsset(userId: string, assetId: string): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  const assets = await db
    .select()
    .from(shopDownloadAssets)
    .where(eq(shopDownloadAssets.id, assetId))
    .limit(1);
  const asset = assets[0];
  if (!asset) return false;
  const paid = await db
    .select({ id: shopOrderItems.id })
    .from(shopOrderItems)
    .innerJoin(shopOrders, eq(shopOrders.id, shopOrderItems.orderId))
    .where(
      and(
        eq(shopOrders.userId, userId),
        eq(shopOrderItems.productId, asset.productId),
        inArray(shopOrders.status, ["paid", "completed", "fulfillment"])
      )
    )
    .limit(1);
  if (paid[0]) return true;
  const product = await db
    .select({ freeSub: shopProducts.freeForSubscriptionProductId })
    .from(shopProducts)
    .where(eq(shopProducts.id, asset.productId))
    .limit(1);
  const requiredSubProduct = product[0]?.freeSub;
  if (!requiredSubProduct) return false;
  const now = new Date();
  const sub = await db
    .select({ id: shopSubscriptions.id })
    .from(shopSubscriptions)
    .where(
      and(
        eq(shopSubscriptions.userId, userId),
        eq(shopSubscriptions.productId, requiredSubProduct),
        eq(shopSubscriptions.status, "active"),
        gt(shopSubscriptions.endsAt, now)
      )
    )
    .limit(1);
  return Boolean(sub[0]);
}

export async function logDownload(assetId: string, userId: string, ip?: string) {
  const db = getDb();
  if (!db) return;
  await db.insert(shopDownloadLogs).values({ userId, assetId, ip });
}

export function buildSignedDownloadUrl(assetId: string, userId: string, siteUrl: string): string | null {
  const exp = Math.floor(Date.now() / 1000) + TTL_SEC;
  const token = signDownloadToken(assetId, userId, exp);
  if (!token) return null;
  return `${siteUrl.replace(/\/$/, "")}/portrait-shop/api/download?token=${encodeURIComponent(token)}`;
}