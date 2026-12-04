import { claimNextJob, completeJob, failJob } from "../queue/internal-queue";
import {
  DAILY_REPORT_JOB_TYPE,
  runDailyUserStaffReport,
} from "./daily-user-staff-report";
import {
  BOT_PRICE_UPDATE_JOB,
  CHANNEL_PUBLISH_JOB,
  runBotPriceUpdate,
  runChannelPublish,
  runShopOpenPriceCheck,
  runSubscriptionExpiryReminder,
  SHOP_OPEN_PRICE_CHECK_JOB,
} from "./shop-queue-handlers";
import { SUBSCRIPTION_EXPIRY_JOB } from "../subscriptions/lifecycle";

export async function processQueueBatch(workerId: string, limit = 5) {
  const results: { id: string; jobType: string; ok: boolean }[] = [];
  for (let i = 0; i < limit; i++) {
    const job = await claimNextJob(workerId);
    if (!job) {
      break;
    }
    try {
      if (job.jobType === DAILY_REPORT_JOB_TYPE) {
        const reportDate =
          (job.payload as { reportDate?: string }).reportDate ??
          new Date().toISOString().slice(0, 10);
        const out = await runDailyUserStaffReport(reportDate);
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === SUBSCRIPTION_EXPIRY_JOB) {
        const out = await runSubscriptionExpiryReminder(
          job.payload as { subscriptionId?: string }
        );
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === SHOP_OPEN_PRICE_CHECK_JOB) {
        const out = await runShopOpenPriceCheck();
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === BOT_PRICE_UPDATE_JOB) {
        await runBotPriceUpdate();
      } else if (job.jobType === CHANNEL_PUBLISH_JOB) {
        await runChannelPublish(job.payload as { queueId?: string });
      }
      await completeJob(job.id);
      results.push({ id: job.id, jobType: job.jobType, ok: true });
    } catch (e) {
      await failJob(job.id, e instanceof Error ? e.message : "unknown");
      results.push({ id: job.id, jobType: job.jobType, ok: false });
    }
  }
  return results;
}