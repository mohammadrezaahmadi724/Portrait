"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { smsOutbox, smsTemplates } from "../../../../db/schema";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { writeShopAdminAudit } from "../../../../lib/store/admin-audit";
import { smsIrSendVerify } from "../../../../lib/sms/sms-ir-client";

export async function saveSmsTemplateMapping(formData: FormData) {
  if (!(await isModuleEnabled("sms"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = getDb();
  if (!db) throw new Error("no db");
  const actionKey = String(formData.get("actionKey"));
  const templateId = Number(formData.get("templateId"));
  const paramNames = String(formData.get("parameterNames") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const map: Record<string, string> = {};
  for (const n of paramNames) map[n] = n;
  await db.transaction(async (tx) => {
    await tx
      .insert(smsTemplates)
      .values({ actionKey, templateId, parameterMapJson: map })
      .onConflictDoUpdate({
        target: smsTemplates.actionKey,
        set: { templateId, parameterMapJson: map, updatedAt: new Date() },
      });
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "sms_templates",
        entityId: actionKey,
        action: "upsert",
        after: { templateId, parameterMapJson: map },
      },
      tx
    );
  });
  revalidatePath("/panel/sms");
}

export async function queueSmsTestSend(formData: FormData) {
  if (!(await isModuleEnabled("sms"))) throw new Error("module disabled");
  await requirePanelAction("queue_admin");
  const db = getDb();
  if (!db) throw new Error("no db");
  const actionKey = String(formData.get("actionKey"));
  const mobile = String(formData.get("mobile"));
  const code = String(formData.get("code") ?? "").slice(0, 25);
  const dedupeKey = `sms-test-${actionKey}-${mobile}-${Date.now()}`;
  await db.insert(smsOutbox).values({
    actionKey,
    mobile,
    parametersJson: { Code: code },
    dedupeKey,
    status: "pending",
  });
  revalidatePath("/panel/sms");
}

export async function processOneSmsOutbox(formData: FormData) {
  if (!(await isModuleEnabled("sms"))) throw new Error("module disabled");
  await requirePanelAction("queue_admin");
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  const [row] = await db.select().from(smsOutbox).where(eq(smsOutbox.id, id)).limit(1);
  if (!row) throw new Error("not found");
  const [tpl] = await db
    .select()
    .from(smsTemplates)
    .where(eq(smsTemplates.actionKey, row.actionKey))
    .limit(1);
  if (!tpl) throw new Error("template mapping missing");
  const params = Object.entries(row.parametersJson as Record<string, string>).map(
    ([name, value]) => ({ name, value: String(value) })
  );
  const sent = await smsIrSendVerify({
    mobile: row.mobile,
    templateId: tpl.templateId,
    parameters: params,
  });
  await db
    .update(smsOutbox)
    .set({
      status: sent.ok ? "sent" : sent.disposition === "retry" ? "pending" : "failed",
      providerMessageId: sent.ok ? sent.messageId : null,
      lastError: sent.ok ? null : "error" in sent ? sent.error : "send failed",
      attempts: row.attempts + 1,
      updatedAt: new Date(),
    })
    .where(eq(smsOutbox.id, id));
  revalidatePath("/panel/sms");
}