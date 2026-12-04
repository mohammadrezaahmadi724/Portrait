import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "../../../../../lib/auth/session-cookie";

export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/panel/login", request.url), 302);
  res.cookies.set(SESSION_COOKIE, "", { maxAge: 0, path: "/" });
  return res;
}