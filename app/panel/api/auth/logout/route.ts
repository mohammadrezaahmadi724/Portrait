import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { sessions } from "../../../../../db/schema";
import {
  SESSION_COOKIE,
  SESSION_COOKIE_PATH,
  readSessionFromCookies,
} from "../../../../../lib/auth/session-cookie";

export async function POST(request: Request) {
  const payload = await readSessionFromCookies();
  const db = getDb();
  if (db && payload?.sid) {
    await db.delete(sessions).where(eq(sessions.id, payload.sid));
  }
  const res = NextResponse.redirect(new URL("/panel/login", request.url), 302);
  res.cookies.set(SESSION_COOKIE, "", {
    maxAge: 0,
    path: SESSION_COOKIE_PATH,
    httpOnly: true,
    sameSite: "lax",
  });
  return res;
}