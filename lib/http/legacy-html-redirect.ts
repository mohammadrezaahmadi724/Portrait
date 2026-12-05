import { NextResponse } from "next/server";

export function redirectLegacyHtml(targetPath: string, request: Request) {
  return NextResponse.redirect(new URL(targetPath, request.url), 301);
}