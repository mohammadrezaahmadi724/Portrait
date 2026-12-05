import { NextResponse } from "next/server";

export function GET(request: Request) {
  const u = new URL(request.url);
  const slug = u.searchParams.get("slug");
  const target = slug ? `/blog/${encodeURIComponent(slug)}` : "/blog";
  return NextResponse.redirect(new URL(target, request.url), 301);
}