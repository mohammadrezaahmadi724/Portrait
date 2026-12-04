import { createHash, randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "../../db/client";
import { telegramLinkCodes } from "../../db/schema";

export async function createTelegramLinkCode(userId: string) {
  const db = getDb();
  if (!db) throw new Error("no db");
  const code = randomBytes(16).toString("hex");
  const codeHash = createHash("sha256").update(code).digest("hex");
  const expiresAt = new Date(Date.now() + 10 * 60_000);
  await db.insert(telegramLinkCodes).values({
    userId,
    codeHash,
    expiresAt,
  });
  return code;
}

export async function consumeTelegramLinkCode(
  code: string,
  telegramUserId: string
): Promise<string | null> {
  const db = getDb();
  if (!db) return null;
  const codeHash = createHash("sha256").update(code).digest("hex");
  const now = new Date();
  const rows = await db
    .select()
    .from(telegramLinkCodes)
    .where(
      and(
        eq(telegramLinkCodes.codeHash, codeHash),
        gt(telegramLinkCodes.expiresAt, now),
        isNull(telegramLinkCodes.usedAt)
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  await db
    .update(telegramLinkCodes)
    .set({ usedAt: now })
    .where(eq(telegramLinkCodes.id, row.id));
  const { linkMessengerUser } = await import("../bots/resolve-user");
  await linkMessengerUser("telegram", telegramUserId, row.userId);
  return row.userId;
}