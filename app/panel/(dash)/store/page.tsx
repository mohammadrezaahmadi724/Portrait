import { guardPanelPage } from "../../../../lib/panel/page-access";
import { isDatabaseConfigured } from "../../../../db/client";

export default async function StoreAdminPage() {
  await guardPanelPage("store");
  return (
    <>
      <h2 style={{ marginTop: 0 }}>فروشگاه — کاتالوگ</h2>
      <p className="panel-muted">
        مدیریت دسته، محصول، پلن و ساعات فروش از طریق دیتابیس و migration؛ UI
        تکمیلی در فاز بعد.
      </p>
      <p>دیتابیس: {isDatabaseConfigured() ? "متصل" : "تنظیم نشده"}</p>
      <p className="panel-muted">
        صفحه عمومی: <a href="/portrait-shop">/portrait-shop</a>
      </p>
    </>
  );
}