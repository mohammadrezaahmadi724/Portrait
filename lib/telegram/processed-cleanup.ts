import { lt, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { telegramProcessedUpdates } from "../../db/schema";

export async function runTelegramProcessedUpdatesCleanup() {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  await db
    .delete(telegramProcessedUpdates)
    .where(lt(telegramProcessedUpdates.createdAt, cutoff));
  return { ok: true, message: "telegram updates cleaned" };
}