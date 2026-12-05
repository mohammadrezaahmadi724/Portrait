import { createHmac } from "crypto";
import { getDb } from "../../db/client";
import { internalQueueJobs } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export function signPartnerWebhook(body: string, secret: string, timestamp: string): string {
  const payload = `${timestamp}.${body}`;
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function enqueuePartnerWebhook(input: {
  partnerId: string;
  event: string;
  payload: unknown;
  dedupeKey: string;
}) {
  if (!(await isModuleEnabled("partner_webhooks"))) return;
  const db = getDb();
  if (!db) return;
  await db.insert(internalQueueJobs).values({
    jobType: "partner_webhook_deliver",
    dedupeKey: input.dedupeKey,
    payload: input,
    status: "pending",
    runAfter: new Date(),
  });
}