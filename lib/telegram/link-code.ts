import { createHash, randomBytes } from "crypto";
import { sql } from "drizzle-orm";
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
  const rows = await db.execute(sql`
    UPDATE telegram_link_codes
    SET used_at = now()
  WHERE code_hash = ${codeHash}
    AND used_at IS NULL
    AND expires_at > now()
    RETURNING user_id
  `);
  const userId = (rows as unknown as { user_id: string }[])[0]?.user_id;
  if (!userId) return null;
  const { linkMessengerUser } = await import("../bots/resolve-user");
  await linkMessengerUser("telegram", telegramUserId, userId);
  return userId;
}