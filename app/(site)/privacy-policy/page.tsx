import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";

export const metadata: Metadata = { title: "حریم خصوصی | Portrait" };

export default function PrivacyPolicyPage() {
  return (
    <SiteLayout>
      <div className="container" style={{ padding: "4rem 1rem", maxWidth: 800 }}>
        <p className="panel-warn">پیش‌نویس — تأییدنشده توسط مدیر پروژه</p>
        <h1>حریم خصوصی</h1>
        <p>
          این پیش‌نویس فقط رویه‌های واقعی Portrait را شرح می‌دهد: کوکی session برای ورود، ذخیرهٔ پیام‌های فرم
          تماس، پرداخت از طریق زرین‌پال، و ارسال OTP/ایمیل تراکنشی در صورت فعال بودن ماژول‌ها.
        </p>
        <p>متن حقوقی نهایی نیازمند تصمیم مدیر پروژه است.</p>
      </div>
    </SiteLayout>
  );
}