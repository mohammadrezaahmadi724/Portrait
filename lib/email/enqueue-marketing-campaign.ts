import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { emailSubscribers } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { getSiteUrl } from "../site-url";
import { listUnsubscribeHeaders } from "./list-unsubscribe-headers";
import { enqueueEmailOutboxInTx } from "./enqueue-outbox";
import { mintEmailUnsubscribeToken } from "./unsubscribe-token";

export type EnqueueCampaignResult =
  | { ok: true; enqueued: number; skipped: number }
  | { ok: false; reason: string };

/** enqueue برای مشترکان تأییدشده؛ بدون HMAC شروع نمی‌شود. */
export async function enqueueMarketingCampaignForConfirmed(input: {
  subject: string;
  bodyText: string;
  campaignId: string;
}): Promise<EnqueueCampaignResult> {
  if (!(await isModuleEnabled("email_marketing"))) {
    return { ok: false, reason: "module disabled" };
  }
  const { marketingCampaignCanStart } = await import("./campaign-guards");
  const guard = marketingCampaignCanStart();
  if (!guard.ok) return { ok: false, reason: guard.reason ?? "blocked" };
  const db = getDb();
  if (!db) return { ok: false, reason: "no db" };

  const subs = await db
    .select({ id: emailSubscribers.id, email: emailSubscribers.email })
    .from(emailSubscribers)
    .where(eq(emailSubscribers.status, "confirmed"))
    .limit(500);

  if (!subs.length) return { ok: true, enqueued: 0, skipped: 0 };

  let enqueued = 0;
  let skipped = 0;
  const base = getSiteUrl();

  await db.transaction(async (tx) => {
    for (const sub of subs) {
      const token = mintEmailUnsubscribeToken(sub.id, sub.email);
      if (!token) {
        skipped += 1;
        continue;
      }
      const unsubUrl = `${base}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
      const headers = listUnsubscribeHeaders(unsubUrl);
      await enqueueEmailOutboxInTx(tx, {
        kind: "marketing",
        toEmail: sub.email,
        subject: input.subject,
        bodyText: input.bodyText,
        headersJson: headers,
        idempotencyKey: `campaign-${input.campaignId}-${sub.id}`,
      });
      enqueued += 1;
    }
  });

  return { ok: true, enqueued, skipped };
}