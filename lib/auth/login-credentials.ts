import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";
import { sessions, users } from "../../db/schema";
import { verifyPassword } from "./password";
import { createSessionToken } from "./session-cookie";

export async function createSessionForEmailPassword(
  db: PortraitDb,
  email: string,
  password: string
): Promise<{ userId: string; token: string } | "credentials" | "session"> {
  const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = found[0];
  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    return "credentials";
  }
  const secretToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(secretToken).digest("hex");
  const expires = new Date(Date.now() + 7 * 86400_000);
  const inserted = await db
    .insert(sessions)
    .values({ userId: user.id, tokenHash, expiresAt: expires })
    .returning({ id: sessions.id });
  const sid = inserted[0]?.id;
  if (!sid) return "session";
  const token = createSessionToken(user.id, sid, secretToken);
  if (!token) return "session";
  return { userId: user.id, token };
}