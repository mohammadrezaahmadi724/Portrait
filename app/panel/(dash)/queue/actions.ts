"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { internalQueueJobs, notificationOutbox } from "../../../../db/schema";
import { writeShopAdminAudit } from "../../../../lib/store/admin-audit";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";

export async function queueEmailFormAction(formData: FormData) {
  if (!(await isModuleEnabled("queue_cron"))) throw new Error("module disabled");
  await requirePanelAction("queue_admin");
  const db = getDb();
  if (!db) throw new Error("no db");
  await db.insert(notificationOutbox).values({
    channel: "email",
    recipient: String(formData.get("recipient")),
    subject: String(formData.get("subject") ?? ""),
    body: String(formData.get("body")),
    status: "queued",
    metadata: { send: Boolean(process.env.SMTP_URL) },
  });
  revalidatePath("/panel/queue");
}

export async function queueSmsPlaceholder(formData: FormData) {
  if (!(await isModuleEnabled("queue_cron"))) throw new Error("module disabled");
  await requirePanelAction("queue_admin");
  const db = getDb();
  if (!db) throw new Error("no db");
  await db.insert(notificationOutbox).values({
    channel: "sms",
    recipient: String(formData.get("recipient")),
    body: String(formData.get("body")),
    status: "queued",
    metadata: { send: false, note: "sms.ir not invoked" },
  });
  revalidatePath("/panel/queue");
}

export async function replayFailedQueueJob(formData: FormData) {
  if (!(await isModuleEnabled("queue_cron"))) throw new Error("module disabled");
  const admin = await requirePanelAction("audit_export");
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  await db.transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(internalQueueJobs)
      .where(and(eq(internalQueueJobs.id, id), eq(internalQueueJobs.status, "failed")))
      .limit(1);
    const job = rows[0];
    if (!job) throw new Error("not failed");
    const [after] = await tx
      .update(internalQueueJobs)
      .set({
        status: "pending",
        attempts: 0,
        lastError: null,
        lockedAt: null,
        lockedBy: null,
        runAfter: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(internalQueueJobs.id, id), eq(internalQueueJobs.status, "failed")))
      .returning();
    if (!after) throw new Error("replay race");
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "internal_queue_jobs",
        entityId: id,
        action: "replay_failed",
        before: job,
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/queue");
}