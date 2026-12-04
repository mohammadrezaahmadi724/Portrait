import { sql, eq, gte } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  articles,
  dailyReportRuns,
  notificationOutbox,
  serviceRequests,
  shopFulfillments,
  supportTicketMessages,
  users,
} from "../../db/schema";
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

  const staff = await db
    .select({ id: users.id, email: users.email, displayName: users.displayName })
  .from(users)
    .where(eq(users.role, "staff"));

  const staffPerformance = [];
  for (const s of staff) {
    const tickets = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(supportTicketMessages)
      .where(
        sql`${supportTicketMessages.authorUserId} = ${s.id} AND ${supportTicketMessages.createdAt} >= ${dayStart}`
      );
    const deliveries = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(shopFulfillments)
      .where(
        sql`${shopFulfillments.staffUserId} = ${s.id} AND ${shopFulfillments.completedAt} >= ${dayStart}`
      );
    const articleEdits = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles)
      .where(
        sql`${articles.authorUserId} = ${s.id} AND ${articles.updatedAt} >= ${dayStart}`
      );
    const requests = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(serviceRequests)
      .where(
        sql`${serviceRequests.assignedStaffUserId} = ${s.id} AND ${serviceRequests.updatedAt} >= ${dayStart}`
      );
    staffPerformance.push({
      staffId: s.id,
      name: s.displayName ?? s.email,
      ticketsAnswered: tickets[0]?.count ?? 0,
      fulfillmentsDone: deliveries[0]?.count ?? 0,
      articlesTouched: articleEdits[0]?.count ?? 0,
      requestsHandled: requests[0]?.count ?? 0,
    });
  }

  const output = {
    reportDate,
    newUsersByRole: counts,
    totalUsers: totalUsers[0]?.count ?? 0,
    staffPerformance,
    totals: {
      ticketsAnswered: staffPerformance.reduce((a, r) => a + r.ticketsAnswered, 0),
      fulfillmentsDone: staffPerformance.reduce((a, r) => a + r.fulfillmentsDone, 0),
      articlesTouched: staffPerformance.reduce((a, r) => a + r.articlesTouched, 0),
      requestsHandled: staffPerformance.reduce((a, r) => a + r.requestsHandled, 0),
    },
  };

  await queueEmailPlaceholder(
    process.env.ADMIN_ALERT_EMAIL ?? "admin@localhost",
    `گزارش روزانه Portrait ${reportDate}`,
    JSON.stringify(output, null, 2)
  );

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