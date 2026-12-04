"use server";

import { scheduleDailyReportJob } from "../../../../lib/jobs/daily-user-staff-report";

export async function enqueueDailyReportAction() {
  const today = new Date().toISOString().slice(0, 10);
  await scheduleDailyReportJob(today);
}