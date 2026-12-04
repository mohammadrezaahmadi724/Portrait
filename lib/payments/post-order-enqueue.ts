import { internalQueueJobs } from "../../db/schema";
import type { PortraitDbTx } from "../../db/client";
import { POST_ORDER_PAID_JOB } from "../jobs/post-payment";

export async function enqueuePostOrderPaidInTx(tx: PortraitDbTx, orderId: string) {
  await tx
    .insert(internalQueueJobs)
    .values({
      jobType: POST_ORDER_PAID_JOB,
      dedupeKey: orderId,
      payload: { orderId },
      status: "pending",
      runAfter: new Date(),
    })
    .onConflictDoNothing({
      target: [internalQueueJobs.jobType, internalQueueJobs.dedupeKey],
    });
}