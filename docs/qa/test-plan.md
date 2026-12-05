# طرح تست مدیر پروژه (Portrait)

## پیش‌نیاز

- PostgreSQL تست (`DATABASE_URL` شامل `_test`)
- `PORTRAIT_ALLOW_TEST_SEED=1` و `node db/scripts/seed-test.mjs`
- `node db/scripts/create-admin.mjs`
- ماژول‌های لازم از `/panel/modules`

## چک‌لیست

1. صفحات عمومی ۹ مسیر تماس — `node scripts/contact-cache-live.mjs` → OK  
2. مهاجرت‌شده‌ها: `/ai-chatbot.html`, `/career.html`, `/career-details.html`, `/project-details.html` — فارسی RTL  
3. تنظیمات تماس و فونت — `/panel/settings`, `/panel/settings/font`  
4. OTP/captcha — `/panel/settings/otp`, `/panel/settings/captcha` (ماژول خاموش → رفتار قبلی)  
5. فرم تماس — ماژول `contact_form` روشن → ارسال و `/panel/contact-messages`  
6. health — `/api/health` و `/api/ready`  
7. فروشگاه sandbox — `ZARINPAL_SANDBOX=true`  
8. proration — ارتقا پس از ۱–۳ تمدید زودهنگام (مبلغ مورد انتظار در گزارش)  

## باگ‌های شناخته‌شده

- ۱۴ خطای tsc در routeهای HTML قفل باقی‌مانده (عمدی)  
- هدر HTML قفل کامل CSP نیاز به `.htaccess` دارد  

## نیازمند تصمیم

- دکمهٔ ورود در هدر HTML مشترک  
- مجوز وب فونت Kalameh  