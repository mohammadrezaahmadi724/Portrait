import { sql, eq, and } from "drizzle-orm";
import { getDb } from "../../db/client";
import { emailOutbox } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { sendEmailMarketing, sendEmailTransactional } from "./smtp-adapter";
import { getSiteUrl } from "../site-url";
import { safeErrorForStorage } from "../log/safe-error-log";

const MAX_ATTEMPTS = 8;
const BATCH = 15;
const LEASE_MS = 5 * 60_000;

function backoffMs(attempts: number) {
  const base = Math.min(3600_000, 60_000 * 2 ** Math.max(0, attempts - 1));
  return base;
}

export async function runEmailOutboxBatch(limit = BATCH) {
  const marketingOn = await isModuleEnabled("email_marketing");
  const transactionalOn = await isModuleEnabled("email_transactional");
  if (!marketingOn && !transactionalOn) {
    return { ok: false as const, message: "module disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db" };
  const now = new Date();
  const leaseUntil = new Date(now.getTime() + LEASE_MS);
  const picked = await db.execute(sql`
    WITH picked AS (
      SELECT id FROM email_outbox
      WHERE (
        (status = 'pending' AND run_after <= ${now})
        OR (status = 'sending' AND locked_until IS NOT NULL AND locked_until <= ${now})
      )
      ORDER BY created_at ASC
      FOR UPDATE SKIP LOCKED
      LIMIT ${limit}
    )
    UPDATE email_outbox AS e
    SET
      status = 'sending',
      attempts = e.attempts + 1,
      locked_until = ${leaseUntil},
      updated_at = ${now}
    FROM picked
    WHERE e.id = picked.id
    RETURNING e.*
  `);
  const rows = picked as unknown as (typeof emailOutbox.$inferSelect)[];
  let sent = 0;
  let skipped = 0;
  for (const row of rows) {
    const leaseGuard = and(
      eq(emailOutbox.id, row.id),
      eq(emailOutbox.status, "sending"),
      eq(emailOutbox.lockedUntil, row.lockedUntil)
    );
    if (row.attempts > MAX_ATTEMPTS) {
      await db
        .update(emailOutbox)
        .set({ status: "failed", lastError: "max attempts", lockedUntil: null, updatedAt: new Date() })
        .where(leaseGuard);
      continue;
    }
    const kindOn =
      row.kind === "marketing"
        ? marketingOn
        : row.kind === "transactional"
          ? transactionalOn
          : false;
    if (!kindOn) {
      await db
        .update(emailOutbox)
        .set({
          status: "skipped",
          lastError: "module disabled for kind",
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      skipped += 1;
      continue;
    }
    if (process.env.EMAIL_SEND_ENABLED !== "true" || !process.env.SMTP_URL?.trim()) {
      await db
        .update(emailOutbox)
        .set({
          status: "skipped",
          lastError: "skipped: driver نیازمند تصمیم",
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      skipped += 1;
      continue;
    }
    const headers = row.headersJson as Record<string, string>;
    let result;
    if (row.kind === "marketing") {
      const unsub =
        headers["List-Unsubscribe"]?.replace(/^<|>$/g, "") ??
        `${getSiteUrl()}/api/email/unsubscribe`;
      if (!unsub.includes("token=")) {
        await db
          .update(emailOutbox)
          .set({
            status: "failed",
            lastError: "marketing missing unsubscribe url",
            lockedUntil: null,
            updatedAt: new Date(),
          })
          .where(leaseGuard);
        continue;
      }
      result = await sendEmailMarketing({
        to: row.toEmail,
        subject: row.subject,
        bodyText: row.bodyText,
        unsubscribeUrl: unsub,
      });
    } else {
      result = await sendEmailTransactional({
        to: row.toEmail,
        subject: row.subject,
        bodyText: row.bodyText,
        headers,
      });
    }
    if (result.ok) {
      await db
        .update(emailOutbox)
        .set({ status: "sent", lastError: null, lockedUntil: null, updatedAt: new Date() })
        .where(leaseGuard);
      sent += 1;
    } else {
      const next = new Date(Date.now() + backoffMs(row.attempts));
      await db
        .update(emailOutbox)
        .set({
          status: row.attempts >= MAX_ATTEMPTS ? "failed" : "pending",
          lastError: safeErrorForStorage(result.error),
          runAfter: next,
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
    }
  }
  return { ok: true as const, message: `sent=${sent} skipped=${skipped}` };
}