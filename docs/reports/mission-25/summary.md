# Mission 25 — summary

پایه: commit 79e9346. تاریخ: 2025-12-05.

## نیازمند تصمیم (خاموش)

OTP پیامکی، bounce، captcha، skew وب‌هوک، کوپن، sitemap، دکمهٔ «ورود» در هدر همهٔ HTMLهای قفل، اطلاعات تماس فوتر قالب (`aivora@domain.com`، آدرس/تلفن USA).

## توقف‌ها

- هش پایدار `/contact.html` در `next dev` (بدون build)
- `npm audit` از mirror محلی
- اسکرین‌شات / visual-diff
- ۴ صفحهٔ مهاجرت باقی‌مانده

## جدول ۲۰ شاخه

| # | موضوع | وضعیت | فایل:خط |
| --- | --- | --- | --- |
| 1 | فرمول proration مابه‌التفاوت | DONE | `lib/subscriptions/upgrade-proration.ts:41` |
| 2 | finalize / renew / fulfill | DONE | `lib/subscriptions/finalize-upgrade-payment.ts:39`, `lifecycle.ts:139`, `fulfill-order.ts:123`, `manual-refund-queue.ts:4` |
| 3 | Reverse زرین‌پال | PARTIAL | `zarinpal-adapter.ts:19` endpoint `payment.zarinpal.com`؛ پنجره ۳۰دقیقه هنوز در کد |
| 4 | nodemailer 10.6.3 | DONE | `package.json:17`, `smtp-adapter.ts:23` |
| 5 | ایمیل subscribe/confirm/outbox | PARTIAL | `subscribe/route.ts:37`, `subscriber-token-ops.ts:48`, `process-outbox.ts:52` |
| 6 | کمپین HMAC + preferences | FAIL | mint در outbox کمپین نیست |
| 7 | sms.ir lease | FAIL | `sms-process-outbox.ts` |
| 8 | template verify | DONE | `verify/route.ts:13` |
| 9 | CMS schema 0009 | DONE | `db/schema/cms-site.ts` |
| 10 | ادیتور `/panel/cms/site-pages` | FAIL | UI نیست |
| 11 | SitePublicShell | DONE | `lib/portrait-chrome/site-public-shell.tsx:6` |
| 12 | `/login` | DONE | `app/login/page.tsx`, `actions.ts:18` |
| 13 | مهاجرت ۵ صفحه | PARTIAL | `app/contact.html/page.tsx` فقط؛ ۴ تای دیگر انگلیسی page-source |
| 14 | hash baseline | PARTIAL | `scripts/data/hash-baseline.json` contact؛ ناپایدار در dev |
| 15 | pages-inventory | DONE | `pages-inventory.md` |
| 16 | ادمین اشتراک / ops | FAIL | stub |
| 17 | partner / delivery / AI / FX | FAIL | stub |
| 18 | کد مرده + env | DONE | حذف `validate-upgrade-payment.ts` |
| 19 | تست‌ها | PARTIAL | 27 pass؛ finalize/lease تست جدا ندارند |
| 20 | smoke/screenshot | STOPPED | `screenshots.md` |