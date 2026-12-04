import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";
import {
  resolveDownloadPath,
  verifyDownloadToken,
} from "../../../../lib/downloads/signed-url";
import { isModuleEnabled } from "../../../../lib/modules/registry";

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
  const storagePath = await resolveDownloadPath(
    parsed.assetId,
    parsed.userId,
    request.headers.get("x-forwarded-for") ?? undefined
  );
  if (!storagePath) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const base = process.env.DOWNLOAD_STORAGE_ROOT?.trim();
  if (!base) {
    return NextResponse.json({ error: "DOWNLOAD_STORAGE_ROOT not set" }, { status: 503 });
  }
  const full = path.join(base, storagePath);
  const data = await readFile(full);
  return new NextResponse(data, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${path.basename(storagePath)}"`,
    },
  });
}