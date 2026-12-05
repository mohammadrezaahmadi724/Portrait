# docs-quotes.md — مأموریت ۲۴

خوانده‌شده در اجرا: **۲۰۲۵-۱۲-۰۵** (UTC+3:30).

## زرین‌پال — Reverse

- منبع: https://www.zarinpal.com/docs/paymentGateway/moreFeatures/reverse
- نقل‌قول: «با استفاده از این متد میتوانید تراکنش های موفقی که از پرداخت آنها نهایت ۳۰ دقیقه گذشته باشد را بدون کارمزد به حساب خریدار سریعا استرداد بزنید»
- endpoint (همان صفحه): `POST https://payment.zarinpal.com/pg/v4/payment/reverse.json`
- پارامترها: `merchant_id` (String, اجباری), `authority` (String, اجباری)

## زرین‌پال — لیست خطا

- منبع: https://www.zarinpal.com/docs/paymentGateway/errorList.html  
- **نیازمند بررسی در این اجرا:** fetch مستقیم صفحه خطا انجام نشد؛ کد پروژه از `lib/payments/zarinpal-verify-codes.ts` استفاده می‌کند.

## sms.ir REST API

- منبع: https://sms.ir/rest-api/ (دریافت ۲۰۲۵-۱۲-۰۵)
- **نیازمند بررسی:** polling `providerStatus` و نگاشت وضعیت در پردازشگر sms_outbox هنوز به کد وصل نشده؛ مستند باید برای شاخهٔ ۱۰ خط‌به‌خط نقل شود.

## RFC 8058 — One-Click List-Unsubscribe

- منبع: https://www.rfc-editor.org/rfc/rfc8058.txt
- نقل‌قول: «The List-Unsubscribe-Post header MUST contain the single key/value pair "List-Unsubscribe=One-Click".»
- نقل‌قول: «The mail receiver MUST NOT perform a POST on the HTTPS URI without user consent.»
- پیاده‌سازی: `lib/email/list-unsubscribe-headers.ts` + GET فرم تأیید در `app/api/email/confirm/route.ts`

## Nodemailer

- منبع رسمی سایت (fetch ۲۰۲۵-۱۲-۰۵): صفحات `nodemailer.com/message/` و `usage/using-embedded-files` در fetch برگشت 404.
- منبع جایگزین برای گزینه‌های امنیتی: `node_modules/nodemailer/CHANGELOG.md` نسخه ۲.۶.۰ — «Added new options disableFileAccess and disableUrlAccess»
- پیاده‌سازی: `lib/email/smtp-adapter.ts` — `createTransport(url, { disableFileAccess: true, disableUrlAccess: true })`
- README پروژه nodemailer (GitHub raw): https://raw.githubusercontent.com/nodemailer/nodemailer/master/README.md — بدون تکرار disableFileAccess در README؛ **نیازمند تصمیم** برای نقل از صفحه مستند زنده nodemailer.com