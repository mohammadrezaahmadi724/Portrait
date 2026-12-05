"use server";

import { createHash, randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "../../db/client";
import { sessions, users } from "../../db/schema";
import { verifyPassword } from "../../lib/auth/password";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "../../lib/auth/session-cookie";
import { isModuleEnabled } from "../../lib/modules/registry";
import { checkScopedRateLimit } from "../../lib/rate-limit/ip-bucket";

export async function loginPublicAction(formData: FormData) {
  if (!(await isModuleEnabled("auth_temp"))) {
    redirect("/login?error=module");
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const bucket = `login_pub:${createHash("sha256").update(email).digest("hex").slice(0, 16)}`;
  if (!(await checkScopedRateLimit(bucket, "public_login", 12))) {
    redirect("/login?error=rate");
  }
  const next = String(formData.get("next") ?? "/panel");
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/panel";

  const db = getDb();
  if (!db) redirect("/login?error=db");

  const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = found[0];
  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    redirect("/login?error=credentials");
  }
  const secretToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(secretToken).digest("hex");
  const expires = new Date(Date.now() + 7 * 86400_000);
  const inserted = await db
    .insert(sessions)
    .values({ userId: user.id, tokenHash, expiresAt: expires })
    .returning({ id: sessions.id });
  const sid = inserted[0]?.id;
  if (!sid) redirect("/login?error=session");
  const token = createSessionToken(user.id, sid, secretToken);
  if (!token) redirect("/login?error=session");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions(7 * 86400));
  redirect(safeNext);
}