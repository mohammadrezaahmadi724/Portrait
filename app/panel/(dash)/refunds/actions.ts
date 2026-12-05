"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { internalQueueJobs, shopAdminAudit } from "../../../../db/schema";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function completeRefundQueueItemAction(formData: FormData) {
  if (!(await isModuleEnabled("payments"))) redirect("/panel/refunds?error=module");
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/refunds?error=db");

  const jobId = String(formData.get("jobId") ?? "").trim();
  const trackingRef = String(formData.get("trackingRef") ?? "").trim().slice(0, 120);
  if (!jobId || !trackingRef) redirect("/panel/refunds?error=validation");

  await db.transaction(async (tx) => {
    const [job] = await tx
      .select()
      .from(internalQueueJobs)
      .where(eq(internalQueueJobs.id, jobId))
      .limit(1);
    if (!job || job.jobType !== "manual_refund_queue") return;
    await tx
      .update(internalQueueJobs)
      .set({
        status: "done",
        lastError: null,
        updatedAt: new Date(),
        payload: { ...(job.payload as object), trackingRef },
      })
      .where(eq(internalQueueJobs.id, jobId));
    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "manual_refund_queue",
      entityId: jobId,
      action: "complete",
      beforeJson: job.payload,
      afterJson: { trackingRef },
    });
  });

  redirect("/panel/refunds?saved=1");
}