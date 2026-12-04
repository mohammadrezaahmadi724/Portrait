"use server";

import { getDb } from "../../../../db/client";
import { notificationOutbox } from "../../../../db/schema";
import { queueEmailPlaceholder } from "../../../../lib/jobs/daily-user-staff-report";
import { revalidatePath } from "next/cache";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";

export async function queueEmailFormAction(formData: FormData) {
  await requireStaffOrAdmin();
  if (!(await isModuleEnabled("queue_cron"))) {
    throw new Error("module disabled");
  }
  const recipient = String(formData.get("recipient") ?? "").trim();
  const subject = String(formData.get("subject") ?? "");
  const body = String(formData.get("body") ?? "");
  await queueEmailPlaceholder(recipient, subject, body);
  revalidatePath("/panel/queue");
}

export async function queueSmsPlaceholder(formData: FormData) {
  await requireStaffOrAdmin();
  if (!(await isModuleEnabled("queue_cron"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const recipient = String(formData.get("recipient") ?? "").trim();
  const body = String(formData.get("body") ?? "");
  await db.insert(notificationOutbox).values({
    channel: "sms",
    recipient,
    body,
    status: "queued",
    metadata: { provider: "sms.ir", send: false },
  });
  revalidatePath("/panel/queue");
}