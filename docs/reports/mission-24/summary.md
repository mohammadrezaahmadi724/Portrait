# Mission 24 — summary

اجرای پایه: commit 087dd4d (بدون git در این مأموریت). تاریخ گزارش: 2025-12-05.

## nodemailer 6.9.16 — advisories (GitHub query, 2025-12-05)

| Advisory | CVE | Range | Fix |
| --- | --- | --- | --- |
| [GHSA-cc9r-2j5m-2m83](https://github.com/advisories/GHSA-cc9r-2j5m-2m83) | CVE-2026-92597 | `>=6.9.16 <9.1.0` | `9.1.0` |
| [GHSA-8PJJ-Q6Q6-QM29](https://github.com/advisories/GHSA-8PJJ-Q6Q6-QM29) | CVE-2026-92597 | mis-parse RFC 5322 comments | `9.1.0` |

ارتقا در این مأموریت **ممنوع** (`package.json` قفل) — **نیازمند تصمیم ممل**.

## نیازمند تصمیم

- ارتقای nodemailer از 6.9.16
- OTP پیامکی (`sms_login_otp`)
- bounce handling ایمیل
- captcha subscribe
- skew وب‌هوک شریک
- بازپرداخت خودکار `creditExcess` proration
- نقل رسمی nodemailer برای `disableFileAccess` / `disableUrlAccess` از nodemailer.com (فعلاً CHANGELOG 2.6.0)

## توقف‌ها

- اسکرین‌شات ۱۲۸۰/۳۹۰: `screenshots.md` → STOPPED
- sms.ir polling + UI اعتبار: بدون wiring
- شاخه‌های ۱۱–۱۹ عمده: stub / بدون UI اجرایی

## جدول ۲۰ شاخه

| # | موضوع | وضعیت | فایل:خط |
| --- | --- | --- | --- |
| 1 | verify قالب بدون کوکی + rate limit | DONE | `app/api/template-activation/verify/route.ts:26-42` |
| 2 | proration + `current_period_start` | DONE | `lib/subscriptions/upgrade-proration.ts:41-50`, `lib/subscriptions/lifecycle.ts:39`, `db/schema/commerce.ts:129` |
| 3 | validate در finalize + review + ریال | PARTIAL | `lib/payments/complete-paid-order-in-tx.ts:35`, `app/portrait-shop/upgrade-review/page.tsx:28`, `lib/format-rial-fa.ts:2` — فاکتور UI ریال همه‌جا نشده |
| 4 | HMAC انصراف + EMAIL_FROM | PARTIAL | `lib/email/unsubscribe-token.ts:9`, `lib/email/smtp-adapter.ts:48` — URL انصراف در ارسال کمپین enqueue نشده |
| 5 | nodemailer امنیت 6.9.16 | PARTIAL | `lib/email/smtp-adapter.ts:22-25`, `lib/email/email-address.ts:10` |
| 6 | outbox lease ایمیل | DONE | `lib/email/process-outbox.ts:26-48` |
| 7 | subscribe rate/confirm GET+POST | PARTIAL | `app/api/email/subscribe/route.ts:36`, `app/api/email/confirm/route.ts:9` — TTL confirm در DB ذخیره نمی‌شود |
| 8 | قفل پنل / ماژول هسته | DONE | `app/panel/(dash)/layout.tsx:13`, `app/panel/(dash)/modules/actions.ts:22` |
| 9 | رسید در finalize | PARTIAL | `lib/jobs/order-receipt-notify.ts:8` — SMS رسید بدون موبایل پروفایل |
| 10 | sms_outbox SKIP LOCKED | FAIL | schema `locked_until` فقط؛ پردازشگر به‌روز نشده |
| 11 | Reverse زرین‌پال | FAIL | `lib/payments/zarinpal-adapter.ts` — endpoint رسمی در docs-quotes، کد align نشده |
| 12 | Partner webhook UI | FAIL | بدون UI جدید |
| 13 | تحویل امن یک‌باره | FAIL | نیازمند تصمیم |
| 14 | جریان حساب AI | FAIL | stub |
| 15 | FX مرجع | FAIL | stub |
| 16 | مرکز ترجیحات | FAIL | `app/panel/account/preferences/page.tsx` بدون action کامل |
| 17 | کمپین ایمیل/پیامک | FAIL | ماژول خاموش |
| 18 | مدیریت اشتراک ادمین | FAIL | بدون UI |
| 19 | ops_dashboard | FAIL | ماژول تعریف شده بدون UI |
| 20 | تست و smoke | PARTIAL | `test/*.test.mjs` 27 pass؛ smoke `/panel` مستند نشد |

## `email_transactional`

ماژول جدید (خاموش): `lib/modules/definitions.ts` — enqueue/process جدا از `email_marketing`.

## tsc

۱۴ خطا در ۷ route قفل — `tsc.txt` (بدون تغییر انتظار).