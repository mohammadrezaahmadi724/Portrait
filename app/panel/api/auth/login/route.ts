import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { sessions, users } from "../../../../../db/schema";
import { verifyPassword } from "../../../../../lib/auth/password";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "../../../../../lib/auth/session-cookie";
import {
  ensureModuleRows,
  isModuleEnabled,
} from "../../../../../lib/modules/registry";

export async function POST(request: Request) {
  await ensureModuleRows();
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
  const secretToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(secretToken).digest("hex");
  const expires = new Date(Date.now() + 7 * 86400 * 1000);
  const inserted = await db
    .insert(sessions)
    .values({
      userId: user.id,
      tokenHash,
      expiresAt: expires,
    })
    .returning({ id: sessions.id });
  const sid = inserted[0]?.id;
  if (!sid) {
    return NextResponse.redirect(
      new URL("/panel/login?err=session", request.url),
      302
    );
  }
  const token = createSessionToken(user.id, sid, secretToken);
  if (!token) {
    return NextResponse.redirect(
      new URL("/panel/login?err=session_secret", request.url),
      302
    );
  }
  const res = NextResponse.redirect(new URL("/panel", request.url), 302);
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(7 * 86400));
  return res;
}