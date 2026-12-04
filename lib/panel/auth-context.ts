import { and, eq, gt } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "../../db/client";
import { sessions, users } from "../../db/schema";
import { readSessionFromCookies } from "../auth/session-cookie";

export async function getPanelUser() {
  const payload = await readSessionFromCookies();
  if (!payload) {
    return null;
  }
  const db = getDb();
  if (!db) {
    return null;
  }
  const now = new Date();
  const row = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
      displayName: users.displayName,
      isActive: users.isActive,
      sessionId: sessions.id,
    })
    .from(users)
    .innerJoin(sessions, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.id, payload.sid),
        eq(users.id, payload.uid),
        eq(users.isActive, true),
        gt(sessions.expiresAt, now)
      )
    )
    .limit(1);
  return row[0] ?? null;
}

export function databaseStatusMessage(): string {
  if (!isDatabaseConfigured()) {
    return "DATABASE_URL تنظیم نشده — schema در db/schema آماده است؛ migrate اجرا نشده.";
  }
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16) {
    return "SESSION_SECRET (حداقل ۱۶ کاراکتر) برای ورود موقت لازم است.";
  }
  return "";
}

export async function requireStaffOrAdmin() {
  const user = await getPanelUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new Error("staff or admin required");
  }
  return user;
}