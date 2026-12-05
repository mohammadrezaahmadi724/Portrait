# summary.md — مأموریت ۲۲

| # | وضعیت | فایل:خط | یادداشت |
|---|--------|---------|---------|
| 1 Reconcile + expired | DONE | `lib/payments/payment-reconcile-verify.ts` 10–12، 64، 123؛ `zarinpal-open-statuses.ts` 2–7 | `inArray` با `zarinpalReconcileCandidateStatuses()` شامل `expired`؛ تست منبع + open-statuses |
| 2 ماژول ← auth | DONE | `lib/panel/page-access.ts` 5–12؛ `customer-access.ts` 5–16؛ `audit-export/route.ts`؛ `audit/page.tsx` | ماژول قبل از کاربر؛ `audit_log` جدا از `reports`؛ CSV neutralize |
| 3 Rate limit | DONE | `lib/auth/anonymous-session.ts`؛ `template-activation/verify/route.ts`؛ `portrait-shop/requests/.../actions.ts` | دامنه+session؛ ناشناس بدون کوکی anon رد |
| 4 Audit در tx | DONE | `app/panel/(dash)/store/actions.ts`؛ `sms/actions.ts` 32 | `writeShopAdminAudit(..., tx)` |
| 5 تیکت و اعلان | PARTIAL | `tickets/page.tsx` replyStaff؛ `tickets/actions.ts` tx+notify؛ `fulfill-order.ts`؛ `unread-count.ts`؛ `account/layout.tsx` | UI پاسخ کارمند + tx؛ **SMS رویداد تیکت بدون موبایل پروفایل** |
| 6 گزارش‌ها جدول | DONE | `app/panel/(dash)/reports/page.tsx` 63، 98، 145 | بدون `<pre>` JSON خام |
| 7 Reverse زرین‌پال | PARTIAL | `zarinpal-reverse.ts`؛ `payments/page.tsx` confirm=UUID؛ `0006` manual queue | **پنجره/endpoint رسمی در docs-quotes نقل کامل نشد** (timeout) |
| 8 Partner webhook | PARTIAL | `db/schema/partner.ts`؛ `0006_small_the_order.sql`؛ `deliver-webhook.ts`؛ `process-queue.ts`؛ `docs/partner-api.md` | تحویل + sign؛ **UI ست webhook/secret برای partner نیست** |
| 9 تحویل امن | FAIL | `lib/secure-delivery/field-crypto.ts` | decode کلید ۳۲بایتی؛ **بدون route یک‌باره FOR UPDATE** |
| 10 جریان حساب AI | FAIL | — | `account_delivery_type` بدون اپراتور/نمایش امن کامل |
| 11 باز/بسته فروشگاه | PARTIAL | `shop-weekly-tehran.ts`؛ UI forcedClosed در store ادمین | بستن هفتگی تهران؛ **نمایش forcedClosed ناقص** |
| 12 FX مرجع | FAIL | — | adapter پیشنهاد → صف ادمین بدون مستند رسمی کامل |
| 13 sms رویدادها | PARTIAL | `lib/sms/enqueue-outbox.ts`؛ `sms-ir-status.ts`؛ `process-queue` sms_outbox | dedupe/normalize؛ **enqueue از پرداخت/تحویل/تیکت ناقص** |
| 14 صف sms + opt-out | PARTIAL | `sms-process-outbox.ts`؛ `ensure-recurring` sms_outbox_process | job ساعتی؛ **polling نگاشت از مستند ناقص**؛ opt-out قبل ارسال بازاریابی ناقص |
| 15 کمپین SMS | FAIL | `sms_campaigns` schema | workflow draft→approved→sent کامل نیست |
| 16 ایمیل subscribe/unsubscribe | PARTIAL | `api/email/unsubscribe/route.ts`؛ `.env.example` EMAIL_SEND_ENABLED | **double opt-in subscribe نیست**؛ توکن hash |
| 17 کمپین email outbox | FAIL | schema `email_outbox` | پردازشگر + List-Unsubscribe روی ارسال واقعی نیست |
| 18 ترجیحات مشتری | FAIL | `account/preferences/page.tsx` | stub؛ بدون toggle/sync opt-out |
| 19 داشبورد عملیات | PARTIAL | `app/panel/(dash)/ops/page.tsx` | شمار صف/outbox/ماژول؛ **لینک سایدبار نیست** |
| 20 تست‌ها | DONE | `test/*.test.mjs`؛ `tests.md` exit 0؛ smoke exit 0؛ `tsc.txt` ۱۴ خطا | guard، csv، partner sign، sms status 0، reconcile source |

## tsc

۱۴ خطا در ۷ route قفل — `tsc.txt`

## هش‌ها

۱۹ مسیر — `hashes.md`؛ سه هش قفل `/` `/about.html` `/contact.html` برابر baseline

## migration

`db/migrations/0006_small_the_order.sql` (generate) — `migration-0006.sql.md`

## نیازمند تصمیم

- OTP ورود پیامکی
- درایور SMTP / پکیج ایمیل
- bounce ایمیل
- captcha برای درخواست خدمات بدون session anon
- skew تأیید timestamp وب‌هوک partner

## توقف‌ها

- اسکرین‌شات ۱۲۸۰/۳۹۰ (`screenshots.md` STOPPED)
- نقل رسمی reverse زرین‌پال (fetch timeout)
- تست runtime `reconcilePendingZarinpalPayments` با DB mock در node (وابسته به extension-less import گراف TS)