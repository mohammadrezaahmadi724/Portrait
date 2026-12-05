import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { partnerApps } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { decryptDeliveryField } from "../secure-delivery/field-crypto";
import {
  deliverPartnerWebhookHttp,
  partnerWebhookBackoffMs,
} from "../partner/deliver-webhook";

export async function runPartnerWebhookDeliver(
  payload: { partnerId?: string; event?: string; payload?: unknown; attempt?: number },
  jobId: string
): Promise<{ ok: boolean; retryMs?: number; message: string }> {
  if (!(await isModuleEnabled("partner_webhooks"))) {
    return { ok: false, message: "module disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const partnerId = String(payload.partnerId ?? "");
  const event = String(payload.event ?? "");
  if (!partnerId || !event) return { ok: false, message: "invalid payload" };
  const [partner] = await db
    .select()
    .from(partnerApps)
    .where(eq(partnerApps.id, partnerId))
    .limit(1);
  if (!partner?.webhookUrl || !partner.webhookSecretCiphertext) {
    return { ok: false, message: "webhook not configured" };
  }
  const secret = decryptDeliveryField(partner.webhookSecretCiphertext);
  if (!secret) return { ok: false, message: "secret decrypt failed" };
  const attempt = Number(payload.attempt ?? 0);
  const nextPayload = { ...payload, attempt: attempt + 1 };
  const out = await deliverPartnerWebhookHttp({
    url: partner.webhookUrl,
    secret,
    event,
    payload: payload.payload,
  });
  if (out.ok) return { ok: true, message: "delivered" };
  const retryMs = partnerWebhookBackoffMs(attempt);
  const { rescheduleJob } = await import("../queue/internal-queue");
  const db2 = getDb();
  if (db2) {
    const { internalQueueJobs } = await import("../../db/schema");
    const { eq } = await import("drizzle-orm");
    await db2
      .update(internalQueueJobs)
      .set({ payload: nextPayload, updatedAt: new Date() })
      .where(eq(internalQueueJobs.id, jobId));
  }
  await rescheduleJob(jobId, retryMs, `http ${out.status}`);
  return { ok: false, retryMs, message: `retry in ${retryMs}ms` };
}