import { NextResponse } from "next/server";
import { getDb } from "../../../../../db/client";
import {
  applyLoginFailureBackoff,
  checkLoginRateLimits,
  isLoginFailureVolumeExceeded,
} from "../../../../../lib/auth/login-rate-limit";
import { createSessionForEmailPassword } from "../../../../../lib/auth/login-credentials";
import { SESSION_COOKIE, sessionCookieOptions } from "../../../../../lib/auth/session-cookie";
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
  if (!(await checkLoginRateLimits(email)) || (await isLoginFailureVolumeExceeded())) {
    return NextResponse.redirect(new URL("/panel/login?err=rate", request.url), 302);
  }
  const session = await createSessionForEmailPassword(db, email, password);
  if (session === "credentials") {
    await applyLoginFailureBackoff(email);
    return NextResponse.redirect(
      new URL("/panel/login?err=credentials", request.url),
      302
    );
  }
  if (session === "session") {
    return NextResponse.redirect(new URL("/panel/login?err=session", request.url), 302);
  }
  const res = NextResponse.redirect(new URL("/panel", request.url), 302);
  res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(7 * 86400));
  return res;
}