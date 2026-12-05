import { and, asc, desc, eq, lte } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  channelPublishQueue,
  notificationOutbox,
  shopProducts,
  shopScheduleLog,
  shopSchedules,
  usdExchangeRates,
} from "../../db/schema";
import { enqueueJob } from "../queue/internal-queue";
import { refreshUsdProductPrices } from "../pricing/adapters";
import { setShopForcedClosed } from "../store/shop-sales";
import { isModuleEnabled } from "../modules/registry";
import { telegramApiCall } from "../telegram/api";
import { formatPriceFrom } from "../portrait-shop/format-price";
import {
  escapeTelegramHtml,
  truncateTelegramHtml,
} from "../telegram/html-escape";
export const SHOP_OPEN_PRICE_CHECK_JOB = "shop_open_price_check";
export const BOT_PRICE_UPDATE_JOB = "bot_price_update";
export const CHANNEL_PUBLISH_JOB = "channel_publish";

const TELEGRAM_CAPTION_MAX = 1024;

export async function runSubscriptionExpiryReminder(payload: {
  subscriptionId?: string;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  await enqueueJob("notification_email", {
    template: "subscription_expiry_reminder",
    subscriptionId: payload.subscriptionId,
    send: false,
  });
  return { ok: true, message: "queued reminder (send:false)" };
}

export async function runShopOpenPriceCheck(): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const now = new Date();
  const rateRows = await db
    .select()
    .from(usdExchangeRates)
    .where(lte(usdExchangeRates.effectiveAt, now))
    .orderBy(desc(usdExchangeRates.effectiveAt))
    .limit(1);
  const rate = rateRows[0];
  if (!rate) {
    await setShopForcedClosed(true);
    await db.insert(shopScheduleLog).values({
      event: "open_blocked",
      detail: "no usd exchange rate",
    });
    await db.insert(notificationOutbox).values({
      channel: "email",
      recipient: process.env.ADMIN_ALERT_EMAIL ?? "admin@localhost",
      subject: "فروشگاه باز نشد — نرخ دلار نیست",
      body: "job shop_open_price_check failed",
      status: "queued",
      metadata: { send: Boolean(process.env.SMTP_URL), provider: "email" },
    });
    return { ok: false, message: "no exchange rate" };
  }
  try {
    await refreshUsdProductPrices(Number(rate.rateIrrPerUsd));
  } catch (e) {
    const msg = e instanceof Error ? e.message : "price refresh failed";
    await setShopForcedClosed(true);
    await db.insert(shopScheduleLog).values({ event: "open_blocked", detail: msg });
    return { ok: false, message: msg };
  }
  const sched = await db.select().from(shopSchedules).limit(1);
  if (sched[0]) {
    await db
      .update(shopSchedules)
      .set({
        scheduleClosedByWeekly: false,
        forcedClosed: false,
        updatedAt: new Date(),
      })
      .where(eq(shopSchedules.id, sched[0].id));
  }
  await db.insert(shopScheduleLog).values({ event: "opened", detail: "price check ok" });
  return { ok: true, message: "shop may open" };
}

export async function runBotPriceUpdate(): Promise<{ ok: boolean; message: string }> {
  if (!(await isModuleEnabled("messenger_bots"))) {
    return { ok: false, message: "module disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const products = await db
    .select()
    .from(shopProducts)
    .where(eq(shopProducts.enabled, true))
    .orderBy(asc(shopProducts.title))
    .limit(40);
  if (products.length === 0) {
    return { ok: true, message: "داده‌ای نیست" };
  }
  const channelId = process.env.TELEGRAM_PRICE_CHANNEL_ID?.trim();
  if (!channelId) {
    return { ok: false, message: "TELEGRAM_PRICE_CHANNEL_ID not set" };
  }
  const lines = products.map(
    (p) => `• ${escapeTelegramHtml(p.title)}: ${escapeTelegramHtml(formatPriceFrom(p))}`
  );
  const text = truncateTelegramHtml(
    `لیست قیمت:\n${lines.join("\n")}`,
    4096
  );
  await db.insert(channelPublishQueue).values({
    platform: "telegram",
    channelId,
    contentJson: { text, parse_mode: "HTML", kind: "bot_price_list" },
    status: "pending",
    send: false,
    log: "awaiting admin approval",
  });
  return { ok: true, message: "price draft queued (pending)" };
}

export async function runChannelPublish(payload: {
  queueId?: string;
}): Promise<{ ok: boolean; message: string }> {
  if (!(await isModuleEnabled("messenger_bots"))) {
    return { ok: false, message: "module disabled" };
  }
  if (process.env.TELEGRAM_SEND_ENABLED !== "true") {
    return { ok: true, message: "send disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const id = payload.queueId;
  if (!id) return { ok: false, message: "missing queueId" };
  const rows = await db
    .select()
    .from(channelPublishQueue)
    .where(
      and(
        eq(channelPublishQueue.id, id),
        eq(channelPublishQueue.status, "approved"),
        eq(channelPublishQueue.platform, "telegram")
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row || !row.send || row.platform !== "telegram") {
    return { ok: false, message: "not approved for send" };
  }
  const content = row.contentJson as {
    text?: string;
    photoUrl?: string;
    parse_mode?: string;
  };
  const chatId = row.channelId;
  let apiOut: unknown;
  if (content.photoUrl) {
    const caption = (content.text ?? "").slice(0, TELEGRAM_CAPTION_MAX);
    apiOut = await telegramApiCall("sendPhoto", {
      chat_id: chatId,
      photo: content.photoUrl,
      caption,
      parse_mode: content.parse_mode ?? "HTML",
    });
  } else {
    const text = truncateTelegramHtml(content.text ?? "", 4096);
    apiOut = await telegramApiCall("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: content.parse_mode ?? "HTML",
    });
  }
  const ok =
    apiOut &&
    typeof apiOut === "object" &&
    "ok" in apiOut &&
    (apiOut as { ok: boolean }).ok === true;
  await db
    .update(channelPublishQueue)
    .set({
      status: ok ? "sent" : "failed",
      log: ok ? "sent" : JSON.stringify(apiOut).slice(0, 500),
    })
    .where(eq(channelPublishQueue.id, id));
  return { ok: Boolean(ok), message: ok ? "sent" : "failed" };
}