import Link from "next/link";
import { isDatabaseConfigured } from "../../../db/client";
import { guardPanelPage } from "../../../lib/panel/page-access";

export default async function PanelHomePage() {
  await guardPanelPage("auth_temp");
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