import { getDb } from "../../db/client";
import { internalQueueJobs } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export { signPartnerWebhook } from "./webhook-sign";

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
    payload: { ...input, attempt: 0 },
    status: "pending",
    runAfter: new Date(),
  });
}