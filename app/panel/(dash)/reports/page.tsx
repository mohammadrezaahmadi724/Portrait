import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { dailyReportRuns, serverLoadSnapshots } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { enqueueDailyReportAction } from "./actions";

export default async function ReportsPage() {
  await guardPanelPage("reports");
  const db = getDb();
  const loads = db
    ? await db.select().from(serverLoadSnapshots).limit(1)
    : [];
  const reports = db
    ? await db
        .select()
        .from(dailyReportRuns)
        .orderBy(desc(dailyReportRuns.createdAt))
        .limit(20)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>گزارش و بار سرور</h2>
      <div className="panel-card">
        <h3>بار سرور</h3>
        <p>
          {loads[0]?.status ?? "not_measured_yet"}
        </p>
        <p className="panel-muted">هنوز سنجیده نشده — عدد ساختگی ثبت نشده.</p>
      </div>
      <form className="panel-card" action={enqueueDailyReportAction}>
        <h3>گزارش روزانه (صف)</h3>
        <p className="panel-muted">
          ارسال ایمیل واقعی وصل نیست؛ خروجی job در پنل نمایش داده می‌شود.
        </p>
        <button className="panel-btn" type="submit" disabled={!db}>
          صف‌گذاری job امروز
        </button>
      </form>
      <div className="panel-card">
        <h3>خروجی‌های ذخیره‌شده</h3>
        {reports.length === 0 && (
          <p className="panel-muted">داده‌ای نیست.</p>
        )}
        <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.8rem" }}>
          {reports.map((r) => JSON.stringify(r.outputJson, null, 2)).join("\n---\n")}
        </pre>
      </div>
    </>
  );
}