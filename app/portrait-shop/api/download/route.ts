import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopDownloadAssets } from "../../../../db/schema";
import {
  logDownload,
  userMayDownloadAsset,
  verifyDownloadToken,
} from "../../../../lib/downloads/signed-url";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { clientIpFromRequest } from "../../../../lib/http/client-ip";
import { attachmentContentDisposition } from "../../../../lib/http/content-disposition";

export async function GET(request: Request) {
  if (!(await isModuleEnabled("store"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "missing token" }, { status: 400 });
  }
  const parsed = verifyDownloadToken(token);
  if (!parsed) {
    return NextResponse.json({ error: "invalid token" }, { status: 403 });
  }
  const allowed = await userMayDownloadAsset(parsed.userId, parsed.assetId);
  if (!allowed) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "no db" }, { status: 503 });
  }
  const rows = await db
    .select()
    .from(shopDownloadAssets)
    .where(eq(shopDownloadAssets.id, parsed.assetId))
    .limit(1);
  const asset = rows[0];
  if (!asset) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const base = process.env.DOWNLOAD_STORAGE_ROOT?.trim();
  if (!base) {
    return NextResponse.json({ error: "DOWNLOAD_STORAGE_ROOT not set" }, { status: 503 });
  }
  const root = path.resolve(base);
  const full = path.resolve(root, asset.storagePath);
  if (!full.startsWith(root + path.sep) && full !== root) {
    return NextResponse.json({ error: "invalid path" }, { status: 400 });
  }
  try {
    await stat(full);
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  await logDownload(parsed.assetId, parsed.userId, clientIpFromRequest(request));
  const nodeStream = createReadStream(full);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;
  return new NextResponse(webStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": attachmentContentDisposition(asset.fileName),
    },
  });
}