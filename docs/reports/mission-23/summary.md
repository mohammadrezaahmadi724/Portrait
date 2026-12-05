# summary.md — مأموریت ۲۳

| # | وضعیت | فایل:خط | یادداشت |
|---|--------|---------|---------|
| 1 SMTP nodemailer + outbox | DONE | `lib/email/smtp-adapter.ts`؛ `process-outbox.ts` SKIP LOCKED؛ `process-queue.ts` email_outbox_process؛ `ensure-recurring.ts` | createTransport(URL)； job ساعتی؛ marketing/transactional جدا |
| 2 double opt-in + unsubscribe | DONE | `api/email/subscribe`؛ `confirm`؛ `unsubscribe` GET فرم / POST RFC8058؛ `enqueue-outbox.ts` | توکن hash؛ تأیید از مسیر transactional |
| 3 proration ارتقا | PARTIAL | `upgrade-proration.ts`؛ `apply-upgrade-checkout.ts`؛ `validate-upgrade-payment.ts`؛ `orders/[id]/page.tsx` | checkout+snapshot+فاکتور؛ **verify لبه‌ها نیاز تست یکپارچه DB** |
| 4 منوی موبایل ۳۹۰ | DONE | `account-portrait.css` 35–55 — ترتیب toggle | CSS اصلاح شد؛ **اسکرین‌شات STOPPED** |
| 4b layout ماژول←auth | DONE | `account/layout.tsx`؛ `(dash)/layout.tsx` guard اول | |
| 5 rate limit | DONE | `template-activation/verify` domain+sess؛ `requests` GET کوکی / POST بدون ساخت | |
| 6 reconcile max age | PARTIAL | `reconcile-age.ts`؛ `payment-reconcile-verify.ts`؛ `ZARINPAL_RECONCILE_MAX_AGE_HOURS` | تست `isPaymentTooOldForReconcile`؛ **تست end-to-end reconcile با mock adapter ناقص** |
| 7 reverse زرین‌پال | FAIL | `zarinpal-adapter.ts` reverse.json | مستند رسمی timeout؛ **تأیید دو ادمین + UI manual_refund نیست** |
| 8 partner webhook UI | FAIL | schema 0006؛ `.env.example` PARTNER_WEBHOOK_SECRET_ENCRYPTION_KEY | بدون UI ذخیره secret |
| 9 SMS رویدادها | PARTIAL | `order-receipt-notify.ts` payment_success | **سایر رویدادها هنوز همه enqueue نشده** |
| 10 پردازشگر SMS | PARTIAL | `sms-process-outbox.ts`؛ `runAfter` schema 0007 | **SKIP LOCKED روی sms outbox و polling job جدا ناقص** |
| 11 تحویل امن | FAIL | `field-crypto.ts` | بدون route یک‌باره |
| 12 جریان AI | FAIL | — | |
| 13 بستن زمان‌بندی | DONE | `shop_schedules.schedule_closed_by_weekly` 0007؛ `shop-weekly-tehran.ts`؛ `shop-sales.ts` | جدا از forcedClosed ادمین |
| 14 FX | FAIL | — | |
| 15 کمپین ایمیل | FAIL | schema campaigns | workflow approved→sent نیست |
| 16 کمپین SMS | FAIL | — | |
| 17 ترجیحات مشتری | FAIL | `account/preferences` | بدون action واقعی |
| 18 ops dashboard | PARTIAL | `ops_dashboard` module؛ `ops/page.tsx` | داده واقعی؛ **retry/outbox عمق کم** |
| 19 رسید پس از پرداخت | PARTIAL | `order-receipt-notify.ts` در `fulfill-order.ts` | email+SMS idempotent؛ **mobile فقط از metadata.notifyMobile** |
| 20 تست‌ها | DONE | `tests.md`؛ guard/proration/reconcile-age؛ smoke endpointهای email | **۱۴ خطای tsc قفل** |

## پکیج (تصمیم ۲۰۲۶-۱۲-۰۵)

- `nodemailer@6.9.16` (dependencies)
- `@types/nodemailer@6.4.17` (devDependencies)

جزئیات در `tests.md`.

## نیازمند تصمیم

OTP پیامکی، bounce ایمیل، captcha، skew وب‌هوک، بازپرداخت مازاد proration.

## توقف‌ها

- اسکرین‌شات ۱۲۸۰/۳۹۰ و منوی موبایل (`screenshots.md`)
- fetch مستند reverse زرین‌پال و sms.ir کامل (`docs-quotes.md`)
- تأیید دومرحله‌ای reverse دو ادمین