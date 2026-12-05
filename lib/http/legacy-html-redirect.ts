import { NextResponse } from "next/server";

export function redirectLegacyHtml(targetPath: string) {
  return NextResponse.redirect(new URL(targetPath, process.env.SITE_URL ?? "http://localhost:3000"), 301);
}