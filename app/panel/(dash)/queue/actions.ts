"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { internalQueueJobs, notificationOutbox } from "../../../../db/schema";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { writeShopAdminAudit } from "../../../../lib/store/admin-audit";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";

export async function queueEmailFormAction(formData: FormData) {
  if (!(await isModuleEnabled("queue_cron"))) throw new Error("module disabled");
  await requireStaffOrAdmin();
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
  await requireStaffOrAdmin();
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
  const admin = await requireAdminUser();
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  const rows = await db
    .select()
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.id, id))
    .limit(1);
  const job = rows[0];
  if (!job || job.status !== "failed") throw new Error("not failed");
  const [after] = await db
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
    .where(eq(internalQueueJobs.id, id))
    .returning();
  await writeShopAdminAudit({
    actorUserId: admin.id,
    entity: "internal_queue_jobs",
    entityId: id,
    action: "replay_failed",
    before: job,
    after,
  });
  revalidatePath("/panel/queue");
}