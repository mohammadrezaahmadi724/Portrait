import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { smsOutbox, smsTemplates } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { smsIrSendVerify, smsIrGetSendStatus } from "../sms/sms-ir-client";
import { safeErrorForStorage } from "../log/safe-error-log";

export async function runSmsOutboxBatch(limit = 20) {
  if (!(await isModuleEnabled("sms"))) return { ok: false, message: "module disabled" };
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const rows = await db
    .select()
    .from(smsOutbox)
    .where(eq(smsOutbox.status, "pending"))
    .limit(limit);
  let sent = 0;
  for (const row of rows) {
    const [tpl] = await db
      .select()
      .from(smsTemplates)
      .where(eq(smsTemplates.actionKey, row.actionKey))
      .limit(1);
    if (!tpl) continue;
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
          attempts: row.attempts + 1,
          updatedAt: new Date(),
        })
        .where(eq(smsOutbox.id, row.id));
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
          updatedAt: new Date(),
        })
        .where(eq(smsOutbox.id, row.id));
      break;
    }
    const nextStatus = result.disposition === "retry" ? "pending" : "failed";
    await db
      .update(smsOutbox)
      .set({
        status: nextStatus,
        lastError: safeErrorForStorage(result.error),
        attempts: row.attempts + 1,
        updatedAt: new Date(),
      })
      .where(eq(smsOutbox.id, row.id));
  }
  return { ok: true, message: `sent=${sent}` };
}