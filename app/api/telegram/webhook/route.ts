import { NextResponse } from "next/server";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { parseJsonBody } from "../../../../lib/http/parse-json";
import {
  isValidTelegramWebhookSecretFormat,
  verifyTelegramWebhookSecret,
} from "../../../../lib/telegram/secret";
import { getDb } from "../../../../db/client";
import { telegramProcessedUpdates } from "../../../../db/schema";
import { internalQueueJobs } from "../../../../db/schema";
import { TELEGRAM_UPDATE_JOB } from "../../../../lib/telegram/queue";
import { isPgUniqueViolation } from "../../../../lib/db/pg-errors";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("messenger_bots"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret || !isValidTelegramWebhookSecretFormat(secret)) {
    return NextResponse.json({ error: "webhook secret not configured" }, { status: 503 });
  }
  const header = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
  if (!verifyTelegramWebhookSecret(header, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ update_id?: number }>(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const update = parsed.data as Record<string, unknown>;
  const updateId = Number(update.update_id);
  if (!Number.isFinite(updateId)) {
    return NextResponse.json({ error: "invalid update" }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "no db" }, { status: 503 });
  }
  const callbackQuery = update.callback_query as { id?: string } | undefined;
  if (
    callbackQuery?.id &&
    process.env.TELEGRAM_SEND_ENABLED === "true"
  ) {
    const { telegramApiCall } = await import("../../../../lib/telegram/api");
    await telegramApiCall("answerCallbackQuery", {
      callback_query_id: callbackQuery.id,
    });
  }
  try {
    await db.transaction(async (tx) => {
      await tx.insert(telegramProcessedUpdates).values({ updateId });
      await tx.insert(internalQueueJobs).values({
        jobType: TELEGRAM_UPDATE_JOB,
        dedupeKey: String(updateId),
        payload: { update },
        status: "pending",
        runAfter: new Date(),
      });
    });
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}