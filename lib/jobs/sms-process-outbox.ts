import { and, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { smsOutbox, smsTemplates } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { smsIrSendVerify, smsIrGetSendStatus } from "../sms/sms-ir-client";
import { safeErrorForStorage } from "../log/safe-error-log";
import { mapSmsOutboxRow } from "../sms/map-outbox-row";

const LEASE_MS = 5 * 60_000;
const MAX_ATTEMPTS = 8;

function backoffMs(attempts: number) {
  return Math.min(3600_000, 60_000 * 2 ** Math.max(0, attempts - 1));
}

export async function runSmsOutboxBatch(limit = 20) {
  if (!(await isModuleEnabled("sms"))) return { ok: false, message: "module disabled" };
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };

  const now = new Date();
  const leaseUntil = new Date(now.getTime() + LEASE_MS);
  const nowIso = now.toISOString();
  const leaseIso = leaseUntil.toISOString();
  const picked = await db.execute(sql`
    WITH picked AS (
      SELECT id FROM sms_outbox
      WHERE (
        (status = 'pending' AND run_after <= ${nowIso}::timestamptz)
        OR (status = 'sending' AND locked_until IS NOT NULL AND locked_until <= ${nowIso}::timestamptz)
      )
      ORDER BY created_at ASC
      FOR UPDATE SKIP LOCKED
      LIMIT ${limit}
    )
    UPDATE sms_outbox AS s
    SET
      status = 'sending',
      attempts = s.attempts + 1,
      locked_until = ${leaseIso}::timestamptz,
      updated_at = ${nowIso}::timestamptz
    FROM picked
    WHERE s.id = picked.id
    RETURNING s.*
  `);

  const rows = (picked as unknown as Record<string, unknown>[]).map(mapSmsOutboxRow);
  let sent = 0;

  for (const row of rows) {
    const leaseGuard = and(
      eq(smsOutbox.id, row.id),
      eq(smsOutbox.status, "sending"),
      eq(smsOutbox.lockedUntil, row.lockedUntil)
    );

    if (row.attempts > MAX_ATTEMPTS) {
      await db
        .update(smsOutbox)
        .set({
          status: "failed",
          lastError: "max attempts",
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      continue;
    }

    const [tpl] = await db
      .select()
      .from(smsTemplates)
      .where(eq(smsTemplates.actionKey, row.actionKey))
      .limit(1);
    if (!tpl) {
      await db
        .update(smsOutbox)
        .set({
          status: "failed",
          lastError: "missing template",
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      continue;
    }

    const params = Object.entries(row.parametersJson as Record<string, string>).map(
      ([name, value]) => ({ name, value: String(value) })
    );
    const result = await smsIrSendVerify({
      mobile: row.mobile,
      templateId: tpl.templateId,
      parameters: params,
    });

    if (result.ok) {
      await db
        .update(smsOutbox)
        .set({
          status: "sent",
          providerMessageId: result.messageId,
          lastError: null,
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      if (result.messageId) {
        await smsIrGetSendStatus(result.messageId);
      }
      sent += 1;
      continue;
    }

    if (!("error" in result)) continue;

    if (result.disposition === "credit_stop") {
      const { enqueueJob } = await import("../queue/internal-queue");
      await enqueueJob(
        "sms_credit_stop_alert",
        { error: result.error },
        new Date(),
        `sms-credit-stop-${new Date().toISOString().slice(0, 10)}`
      );
      await db
        .update(smsOutbox)
        .set({
          status: "failed",
          lastError: safeErrorForStorage(result.error),
          lockedUntil: null,
          updatedAt: new Date(),
        })
        .where(leaseGuard);
      break;
    }

    const nextStatus = result.disposition === "retry" ? "pending" : "failed";
    const runAfter =
      nextStatus === "pending" ? new Date(Date.now() + backoffMs(row.attempts)) : row.runAfter;
    await db
      .update(smsOutbox)
      .set({
        status: nextStatus,
        lastError: safeErrorForStorage(result.error),
        runAfter,
        lockedUntil: null,
        updatedAt: new Date(),
      })
      .where(leaseGuard);
  }

  return { ok: true, message: `sent=${sent}` };
}