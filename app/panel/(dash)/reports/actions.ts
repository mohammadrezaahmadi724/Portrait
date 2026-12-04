"use server";

import { scheduleDailyReportJob } from "../../../../lib/jobs/daily-user-staff-report";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";

export async function enqueueDailyReportAction() {
  await requireStaffOrAdmin();
  if (!(await isModuleEnabled("queue_cron"))) {
    throw new Error("module disabled");
  }
  const today = new Date().toISOString().slice(0, 10);
  await scheduleDailyReportJob(today);
}