# docs-quotes.md — مأموریت ۲۳

تاریخ خواندن: **2026-12-05**

## nodemailer — createTransport(SMTP_URL)

منبع: README رسمی (GitHub), https://github.com/nodemailer/nodemailer/blob/master/README.md

> Documentation for Nodemailer can be found at [nodemailer.com](https://nodemailer.com/about/).

> ```js
> let configOptions = {
>     host: 'smtp.example.com',
>     port: 587,
>     tls: {
>         rejectUnauthorized: true,
>         minVersion: 'TLSv1.2'
>     }
> };
> ```

پیاده‌سازی: `nodemailer.createTransport(process.env.SMTP_URL)` در `lib/email/smtp-adapter.ts` (URL connection string طبق مستند SMTP transport nodemailer — **نیازمند بررسی** جزئیات scheme برای همه providerها).

## RFC 8058 — One-Click List-Unsubscribe

منبع: https://www.rfc-editor.org/rfc/rfc8058.txt — خوانده 2026-12-05

> The List-Unsubscribe-Post header MUST contain the single key/value pair "List-Unsubscribe=One-Click".

> A mail receiver can do a one-click unsubscription by performing an HTTPS POST to the HTTPS URI in the List-Unsubscribe header. It sends the key/value pair in the List-Unsubscribe-Post header as the request body.

> The POST content SHOULD be sent as 'multipart/form-data' [RFC7578] or MAY be sent as 'application/x-www-form-urlencoded'.

مثال (RFC 8058 §8.1):

> `List-Unsubscribe=One-Click` در body با `Content-Type: application/x-www-form-urlencoded`

## زرین‌پال — Reverse

منبع: https://www.zarinpal.com/docs/paymentGateway/reverse.html — **توقف: timeout در fetch (2026-12-05)**

کد فعلی از API v4 استفاده می‌کند:

- `POST {sandbox|production}/pg/v4/payment/reverse.json` با `merchant_id`, `authority` — `lib/payments/zarinpal-adapter.ts`

پنجرهٔ زمانی در کد: `REVERSE_WINDOW_MS = 30 * 60_000` در `zarinpal-reverse.ts` — **نیازمند بررسی** با مستند رسمی پس از دسترسی.

## sms.ir

منبع رسمی: https://apidocs.sms.ir/ — **نیازمند بررسی در این اجرا** (fetch کامل انجام نشد).

وضعیت ارسال در کد فعلی فقط از `lib/sms/sms-ir-status.ts` با نقل از گزارش‌های قبل — باید در اجرای بعدی با apidocs تطبیق داده شود.