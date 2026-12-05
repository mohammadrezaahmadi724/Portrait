"use server";

import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import {
  applyLoginFailureBackoff,
  checkLoginRateLimits,
  isLoginFailureVolumeExceeded,
} from "../../lib/auth/login-rate-limit";
import { createSessionForEmailPassword } from "../../lib/auth/login-credentials";
import { sanitizeLoginNextPath } from "../../lib/auth/validate-login-next";
import { getDb } from "../../db/client";
import { SESSION_COOKIE, sessionCookieOptions } from "../../lib/auth/session-cookie";
import { isModuleEnabled } from "../../lib/modules/registry";
export async function loginPublicAction(formData: FormData) {
  if (!(await isModuleEnabled("auth_temp"))) {
    redirect("/login?error=module");
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!(await checkLoginRateLimits(email)) || (await isLoginFailureVolumeExceeded())) {
    redirect("/login?error=rate");
  }
  const next = String(formData.get("next") ?? "/panel");
  const h = await headers();
  const origin = h.get("x-forwarded-host")
    ? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host")}`
    : "http://localhost:3000";
  const safeNext = sanitizeLoginNextPath(next, origin);

  const db = getDb();
  if (!db) redirect("/login?error=db&next=" + encodeURIComponent(safeNext));

  const session = await createSessionForEmailPassword(db, email, password);
  if (session === "credentials") {
    await applyLoginFailureBackoff(email);
    redirect("/login?error=credentials&next=" + encodeURIComponent(safeNext));
  }
  if (session === "session") redirect("/login?error=session&next=" + encodeURIComponent(safeNext));
  const jar = await cookies();
  jar.set(SESSION_COOKIE, session.token, sessionCookieOptions(7 * 86400));
  redirect(safeNext);
}