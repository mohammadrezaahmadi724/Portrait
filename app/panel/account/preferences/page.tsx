import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerPreferencesPage() {
  await guardCustomerPortal("customer_portal");
  return (
    <>
      <h2 style={{ marginTop: 0 }}>اطلاع‌رسانی‌ها و رضایت</h2>
      <p className="panel-muted">
        تاگل پیامک/ایمیل بازاریابی پس از اتصال کامل به sms_opt_outs و email_subscribers —
        نیازمند تصمیم برای فیلدهای رضایت در پروفایل.
      </p>
      <p className="panel-muted">داده‌ای نیست.</p>
    </>
  );
}