import { createHmac, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopDownloadAssets, shopDownloadLogs } from "../../db/schema";

const TTL_SEC = 900;

function secret(): string | null {
  const s = process.env.DOWNLOAD_SIGNING_SECRET ?? process.env.SESSION_SECRET;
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

export async function resolveDownloadPath(assetId: string, userId: string, ip?: string) {
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(shopDownloadAssets)
    .where(eq(shopDownloadAssets.id, assetId))
    .limit(1);
  const asset = rows[0];
  if (!asset) return null;
  await db.insert(shopDownloadLogs).values({ userId, assetId, ip });
  return asset.storagePath;
}

export function buildSignedDownloadUrl(assetId: string, userId: string, siteUrl: string): string | null {
  const exp = Math.floor(Date.now() / 1000) + TTL_SEC;
  const token = signDownloadToken(assetId, userId, exp);
  if (!token) return null;
  return `${siteUrl.replace(/\/$/, "")}/portrait-shop/api/download?token=${encodeURIComponent(token)}`;
}