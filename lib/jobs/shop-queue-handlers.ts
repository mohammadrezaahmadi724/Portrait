import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  notificationOutbox,
  shopScheduleLog,
  shopSchedules,
  usdExchangeRates,
} from "../../db/schema";
import { enqueueJob } from "../queue/internal-queue";
import { refreshUsdProductPrices } from "../pricing/adapters";
import { setShopForcedClosed } from "../store/shop-sales";
import { desc } from "drizzle-orm";

export const SHOP_OPEN_PRICE_CHECK_JOB = "shop_open_price_check";
export const BOT_PRICE_UPDATE_JOB = "bot_price_update";
export const CHANNEL_PUBLISH_JOB = "channel_publish";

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
  const rateRows = await db
    .select()
    .from(usdExchangeRates)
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
    await db.insert(notificationOutbox).values({
      channel: "email",
      recipient: process.env.ADMIN_ALERT_EMAIL ?? "admin@localhost",
      subject: "فروشگاه باز نشد — خطای قیمت",
      body: msg,
      status: "queued",
      metadata: { send: Boolean(process.env.SMTP_URL) },
    });
    return { ok: false, message: msg };
  }
  const sched = await db.select().from(shopSchedules).limit(1);
  if (sched[0]) {
    await db
      .update(shopSchedules)
      .set({ forcedClosed: false, updatedAt: new Date() })
      .where(eq(shopSchedules.id, sched[0].id));
  }
  await db.insert(shopScheduleLog).values({ event: "opened", detail: "price check ok" });
  return { ok: true, message: "shop may open" };
}

export async function runBotPriceUpdate(): Promise<{ ok: boolean; message: string }> {
  return { ok: true, message: "bot price update stub (نیازمند بررسی)" };
}

export async function runChannelPublish(payload: {
  queueId?: string;
}): Promise<{ ok: boolean; message: string }> {
  return {
    ok: true,
    message: `channel publish stub send:false id=${payload.queueId ?? "?"}`,
  };
}