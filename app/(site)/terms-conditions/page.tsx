import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";

export const metadata: Metadata = { title: "قوانین و شرایط | Portrait" };

export default function TermsPage() {
  return (
    <SiteLayout>
      <div className="container" style={{ padding: "4rem 1rem", maxWidth: 800 }}>
        <p className="panel-warn">پیش‌نویس — تأییدنشده توسط مدیر پروژه</p>
        <h1>قوانین و شرایط استفاده</h1>
        <p>
          خرید اشتراک و خدمات از فروشگاه Portrait مشمول قوانین پرداخت آنلاین و سیاست تمدید/ارتقای اشتراک اعلام‌شده در
          پنل کاربری است.
        </p>
        <p>متن نهایی نیازمند تصمیم مدیر پروژه است.</p>
      </div>
    </SiteLayout>
  );
}