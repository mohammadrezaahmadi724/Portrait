import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { dailyReportRuns, serverLoadSnapshots } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { enqueueDailyReportAction } from "./actions";
import { persistServerLoadSnapshot } from "../../../../lib/metrics/server-load";
import { loadCommerceAdminSnapshot } from "../../../../lib/reports/commerce-snapshot";
import { dailySalesTehranTable } from "../../../../lib/reports/daily-sales-tehran";
import { quotaUsageAdminTable } from "../../../../lib/reports/quota-usage-admin";

export default async function ReportsPage() {
  await guardPanelPage("reports");
  const liveMetrics = await persistServerLoadSnapshot();
  const commerce = await loadCommerceAdminSnapshot();
  const dailyTehran = await dailySalesTehranTable();
  const quotaUsage = await quotaUsageAdminTable();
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
        <h3>فروش امروز (Asia/Tehran، verified_at)</h3>
        {!dailyTehran && <p className="panel-muted">داده‌ای نیست.</p>}
        {dailyTehran && (
          <table style={{ width: "100%", fontSize: "0.85rem" }}>
            <tbody>
              <tr>
                <td>روز</td>
                <td>{dailyTehran.dayTehran}</td>
              </tr>
              <tr>
                <td>فروش محصول (ریال)</td>
                <td>{dailyTehran.productSalesIrr}</td>
              </tr>
              <tr>
                <td>شارژ کیف پول (ریال)</td>
                <td>{dailyTehran.walletTopupIrr}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
      <div className="panel-card">
        <h3>فروشگاه (DB)</h3>
        {!commerce && <p className="panel-muted">داده‌ای نیست.</p>}
        {commerce && (
          <table style={{ width: "100%", fontSize: "0.85rem" }}>
            <tbody>
              {Object.entries(commerce).map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{typeof v === "object" ? JSON.stringify(v) : String(v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="panel-card">
        <h3>مصرف سهمیه (ادمین)</h3>
        {!quotaUsage?.rows.length && <p className="panel-muted">داده‌ای نیست.</p>}
        {!!quotaUsage?.rows.length && (
          <table style={{ width: "100%", fontSize: "0.85rem" }}>
            <thead>
              <tr>
                <th align="right">کاربر</th>
                <th align="right">سهمیه</th>
                <th align="right">باقی‌مانده</th>
              </tr>
            </thead>
            <tbody>
              {quotaUsage.rows.map((r, i) => (
                <tr key={`${r.userId}-${i}`}>
                  <td>{r.userId}</td>
                  <td>{r.label}</td>
                  <td>{r.quotaRemaining === null ? "نامحدود" : r.quotaRemaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="panel-card">
        <h3>بار سرور</h3>
        <p>{loads[0]?.status ?? "measured"}</p>
        {liveMetrics && (
          <table style={{ width: "100%", fontSize: "0.85rem" }}>
            <tbody>
              {Object.entries(liveMetrics as Record<string, unknown>).map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{typeof v === "object" ? JSON.stringify(v) : String(v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
        {reports[0] && (
          <svg
            width="320"
            height="120"
            viewBox="0 0 320 120"
            role="img"
            aria-label="نمودار کاربران جدید"
          >
            <rect width="320" height="120" fill="#fff" />
            {(() => {
              const roles = (reports[0].outputJson as { newUsersByRole?: { role: string; count: number }[] })
                .newUsersByRole ?? [];
              const max = Math.max(1, ...roles.map((r) => r.count));
              return roles.map((r, i) => {
                const h = (r.count / max) * 80;
                return (
                  <rect
                    key={r.role}
                    x={20 + i * 70}
                    y={100 - h}
                    width="40"
                    height={h}
                    fill="#000"
                  />
                );
              });
            })()}
          </svg>
        )}
        {reports.map((r) => {
          const out = (r.outputJson ?? {}) as Record<string, unknown>;
          return (
            <table key={r.id} style={{ width: "100%", fontSize: "0.8rem", marginBottom: "1rem" }}>
              <caption>{r.reportDate?.toString() ?? r.id}</caption>
              <tbody>
                {Object.entries(out).map(([k, v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{typeof v === "object" ? JSON.stringify(v) : String(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        })}
      </div>
    </>
  );
}