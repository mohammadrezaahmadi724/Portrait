import { sql, eq, gte } from "drizzle-orm";
import { getDb } from "../../db/client";
import { users, dailyReportRuns, notificationOutbox } from "../../db/schema";
import { enqueueJob } from "../queue/internal-queue";

export const DAILY_REPORT_JOB_TYPE = "daily_user_staff_report";

export async function scheduleDailyReportJob(reportDate: string) {
  return enqueueJob(DAILY_REPORT_JOB_TYPE, { reportDate });
}

export async function runDailyUserStaffReport(reportDate: string) {
  const db = getDb();
  if (!db) {
    return {
      ok: false,
      message: "DATABASE_URL not configured",
      output: {},
    };
  }
  const dayStart = new Date(`${reportDate}T00:00:00.000Z`);
  const counts = await db
    .select({
      role: users.role,
      count: sql<number>`count(*)::int`,
    })
    .from(users)
    .where(gte(users.createdAt, dayStart))
    .groupBy(users.role);

  const totalUsers = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users);

  const output = {
    reportDate,
    newUsersByRole: counts,
    totalUsers: totalUsers[0]?.count ?? 0,
    staffPerformance: [],
    note: "گزارش عملکرد پرسنل وقتی دادهٔ واقعی ثبت شود پر می‌شود.",
  };

  await db.insert(dailyReportRuns).values({
    reportDate,
    scope: "users_and_staff",
    outputJson: output,
  });

  return { ok: true, message: "stored", output };
}

export async function queueEmailPlaceholder(
  recipient: string,
  subject: string,
  body: string
) {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .insert(notificationOutbox)
    .values({
      channel: "email",
      recipient,
      subject,
      body,
      status: "queued",
    })
    .returning({ id: notificationOutbox.id });
  return rows[0]?.id ?? null;
}