import { enqueueJob } from "../queue/internal-queue";

export const POST_ORDER_PAID_JOB = "post_order_paid";

export async function enqueuePostPaymentJobs(orderId: string) {
  await enqueueJob(POST_ORDER_PAID_JOB, { orderId });
}