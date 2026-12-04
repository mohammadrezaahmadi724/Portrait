import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { messengerBotUserLinks } from "../../db/schema";

export async function resolveBotLinkedUserId(
  platform: string,
  externalUserId: string
): Promise<string | null> {
  const db = getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(messengerBotUserLinks)
    .where(
      and(
        eq(messengerBotUserLinks.platform, platform),
        eq(messengerBotUserLinks.externalUserId, externalUserId)
      )
    )
    .limit(1);
  return rows[0]?.userId ?? null;
}