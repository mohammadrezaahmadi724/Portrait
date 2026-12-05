import Link from "next/link";
import { getDb, isDatabaseConfigured } from "../../../db/client";
import { guardPanelPage } from "../../../lib/panel/page-access";
import { fetchDailyOrderCounts } from "../../../lib/panel/dashboard-kpi";
import { SvgBarChart } from "../../../lib/panel/svg-bar-chart";
import { isModuleEnabled } from "../../../lib/modules/registry";

export default async function PanelHomePage() {
  await guardPanelPage("auth_temp");
  const db = getDb();
  const storeOn = await isModuleEnabled("store");
  const orderSeries = db && storeOn ? await fetchDailyOrderCounts(db, 7) : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>داشبورد</h2>
      <div className="panel-card">
        <p className="panel-muted">
          سایت عمومی Portrait (HTML فعلی) از این پنل جداست و ظاهر آن عوض نشده.
        </p>
        <p>
          دیتابیس:{" "}
          {isDatabaseConfigured() ? "DATABASE_URL تنظیم شده" : "تنظیم نشده"}
        </p>
      </div>
      {storeOn && (
        <div className="panel-card" style={{ marginTop: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>سفارش‌های ۷ روز اخیر</h3>
          {!orderSeries.length && <p className="panel-muted">داده‌ای نیست.</p>}
          {orderSeries.length > 0 && (
            <SvgBarChart values={orderSeries} label="تعداد سفارش روزانه" />
          )}
        </div>
      )}
      <h3>میانبرها</h3>
      <ul className="panel-muted">
        <li>
          <Link href="/panel/cms/pages">صفحات CMS</Link>
        </li>
        <li>
          <Link href="/panel/articles">مقالات</Link>
        </li>
        <li>
          <Link href="/panel/reports">گزارش و بار سرور</Link>
        </li>
      </ul>
    </>
  );
}