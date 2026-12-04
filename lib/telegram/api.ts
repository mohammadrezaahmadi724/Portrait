import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { channelPublishQueue, messengerBots } from "../../db/schema";
import { decryptBotToken } from "../bots/token-crypto";

const API_BASE = "https://api.telegram.org/bot";

export async function telegramApiCall(method: string, body: Record<string, unknown>) {
  const sendEnabled = process.env.TELEGRAM_SEND_ENABLED === "true";
  if (!sendEnabled) {
    if (method === "setWebhook") {
      return {
        ok: false,
        error: "TELEGRAM_SEND_ENABLED is false — webhook not set",
      };
    }
    const db = getDb();
    if (db) {
      await db.insert(channelPublishQueue).values({
        platform: "telegram",
        channelId: "bot_api",
        contentJson: { method, body, send: false },
        send: false,
        log: "TELEGRAM_SEND_ENABLED is false",
      });
    }
    return { ok: true, skipped: true };
  }
  const db = getDb();
  if (!db) return { ok: false, error: "no db" };
  const bots = await db
    .select()
    .from(messengerBots)
    .where(eq(messengerBots.platform, "telegram"))
    .limit(1);
  const bot = bots[0];
  if (!bot?.enabled) return { ok: false, error: "bot disabled" };
  const token = decryptBotToken(bot.encryptedToken);
  const res = await fetch(`${API_BASE}${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as { ok?: boolean };
  if (data.ok === false) {
    return data;
  }
  return data;
}

export async function setTelegramWebhook(input: {
  url: string;
  secretToken: string;
}) {
  return telegramApiCall("setWebhook", {
    url: input.url,
    secret_token: input.secretToken,
    allowed_updates: ["message", "callback_query"],
  });
}