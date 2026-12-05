import type { PortraitDbTx } from "../../db/client";
import { internalQueueJobs } from "../../db/schema";

export async function enqueueManualRefundInTx(
  tx: PortraitDbTx,
  input: {
    paymentId: string;
    orderId: string;
    reason: string;
  }
) {
  await tx
    .insert(internalQueueJobs)
    .values({
      jobType: "manual_refund_queue",
      payload: {
        paymentId: input.paymentId,
        orderId: input.orderId,
        reason: input.reason,
      },
      status: "pending",
      dedupeKey: `manual-refund-${input.paymentId}`,
      runAfter: new Date(),
    })
    .onConflictDoNothing({
      target: [internalQueueJobs.jobType, internalQueueJobs.dedupeKey],
    });
}