import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { sessions, users } from "../../../../../db/schema";
import { verifyPassword } from "../../../../../lib/auth/password";
import {
  SESSION_COOKIE,
  createSessionToken,
  newSessionId,
} from "../../../../../lib/auth/session-cookie";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("auth_temp"))) {
    return NextResponse.json({ error: "auth_temp module disabled" }, { status: 403 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.redirect(
      new URL("/panel/login?err=db", request.url),
      302
    );
  }
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const found = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  const user = found[0];
  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.redirect(
      new URL("/panel/login?err=credentials", request.url),
      302
    );
  }
  const sid = newSessionId();
  const expires = new Date(Date.now() + 7 * 86400 * 1000);
  await db.insert(sessions).values({
    id: sid,
    userId: user.id,
    tokenHash: sid,
    expiresAt: expires,
  });
  const token = createSessionToken(user.id, sid);
  if (!token) {
    return NextResponse.redirect(
      new URL("/panel/login?err=session_secret", request.url),
      302
    );
  }
  const res = NextResponse.redirect(new URL("/panel", request.url), 302);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 86400,
  });
  return res;
}