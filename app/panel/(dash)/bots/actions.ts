"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { channelPublishQueue } from "../../../../db/schema";
import { enqueueJob } from "../../../../lib/queue/internal-queue";
import { CHANNEL_PUBLISH_JOB } from "../../../../lib/jobs/shop-queue-handlers";
import { setTelegramWebhook } from "../../../../lib/telegram/api";
import { getSiteUrl } from "../../../../lib/site-url";
import { isValidTelegramWebhookSecretFormat } from "../../../../lib/telegram/secret";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function approveChannelPublish(formData: FormData) {
  if (!(await isModuleEnabled("messenger_bots"))) throw new Error("module disabled");
  const admin = await requireStaffOrAdmin();
  if (admin.role !== "admin") throw new Error("admin required");
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const id = String(formData.get("id"));
  await db
    .update(channelPublishQueue)
    .set({
      status: "approved",
      approvedByUserId: admin.id,
      send: false,
      log: "نیازمند بررسی — send:false",
    })
    .where(eq(channelPublishQueue.id, id));
  await enqueueJob(CHANNEL_PUBLISH_JOB, { queueId: id });
  revalidatePath("/panel/bots");
}

export async function registerTelegramWebhook() {
  if (!(await isModuleEnabled("messenger_bots"))) throw new Error("module disabled");
  const admin = await requireStaffOrAdmin();
  if (admin.role !== "admin") throw new Error("admin required");
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret || !isValidTelegramWebhookSecretFormat(secret)) {
    throw new Error("TELEGRAM_WEBHOOK_SECRET invalid");
  }
  const url = `${getSiteUrl()}/api/telegram/webhook`;
  await setTelegramWebhook({ url, secretToken: secret });
  revalidatePath("/panel/bots");
}