import { claimNextJob, completeJob, failJob } from "../queue/internal-queue";
import {
  DAILY_REPORT_JOB_TYPE,
  runDailyUserStaffReport,
} from "./daily-user-staff-report";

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