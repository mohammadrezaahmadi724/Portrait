# summary.md — مأموریت ۲۰

| # | وضعیت | فایل / خط (نمونه) | یادداشت |
|---|--------|-------------------|---------|
| 1 زرین‌پال verify | DONE | `lib/payments/zarinpal-verify-codes.ts`؛ `payment-reconcile-verify.ts`؛ `zarinpal-adapter.ts` | جدول رسمی؛ −12/−52 retry؛ −51 با سن؛ −41 قبل initiate؛ failed+100/101 → verified |
| 2 checkout | DONE | `lib/checkout/website-checkout.ts`؛ `app/portrait-shop/pay/page.tsx` 6–30؛ `pay/actions.ts` | TTL authority؛ UUID→404؛ POST شروع پرداخت |
| 3 توکن + ریال | DONE | `app/panel/api/account/template-token-once/route.ts`؛ `lib/money/decimal-rial.ts` 8+؛ `test/decimal-rial.test.mjs` | FOR UPDATE؛ half-up |
| 4 IP | DONE | `lib/http/client-ip.ts`؛ `lib/rate-limit/ip-bucket.ts`؛ `test/client-ip.test.mjs` | hops=length−N؛ TRUST_REAL_IP؛ بدون TRUST_PROXY بدون سطل IP |
| 5 تلگرام | PARTIAL | `app/api/telegram/webhook/route.ts` 41–49؛ `lib/telegram/process-update.ts`؛ `shop-queue-handlers.ts` | answerCallback؛ انتشار فقط telegram؛ قیمت→pending؛ پنجره rate در DB باید تأیید شود |
| 6 chrome | PARTIAL | `lib/portrait-chrome/nav-inactive.ts`؛ `absolutize-urls.ts`؛ `account-portrait.css`؛ `shop-shell.tsx` | منو غیرفعال؛ موبایل تک‌ستونه؛ اسکرین‌شات `screenshots.md` PARTIAL |
| 7 ادمین فروشگاه | PARTIAL | `lib/store/admin-form.ts`؛ `app/panel/(dash)/store/actions.ts` | اعتبارسنجی محصول/plan/schedule؛ audit هنوز بیرون tx؛ entitlement/download/FX toggle ناقص |
| 8 migration 0004 | DONE | `db/migrations/0004_happy_the_renegades.sql`؛ `queue/actions.ts` 43+؛ `process-queue.ts` JOB_MODULES | backfill SQL؛ replayFailedQueueJob؛ cleanup job |
| 9 گزارش/اعلان/تیکت | PARTIAL | `lib/reports/daily-sales-tehran.ts`؛ `reports/page.tsx` 30–50؛ `tickets/[id]/page.tsx` | جدول فروش امروز؛ `notifyPanelUser` کم‌اتصال؛ تیکت لیست+جزئیات بدون پیوست |
| 10 reverse زرین‌پال | PARTIAL | `lib/payments/zarinpal-reverse.ts` 1–15؛ `lib/modules/definitions.ts` | ماژول خاموش؛ API واقعی و ادمین دو مرحله‌ای نشد |
| 11 تحویل دستی اپراتور | FAIL | `lib/modules/definitions.ts` `manual_fulfillment_ops` | UI صف pending / claim اتمیک پیاده نشد |
| 12 تحویل امن | FAIL | — | AES-GCM + نمایش یک‌باره پیاده نشد (ماژول `secure_delivery` فقط تعریف) |
| 13 حساب AI | FAIL | `db/schema/store.ts` `account_delivery_type` | جریان prebuilt/ایمیل خریدار در UI/ops نیست |
| 14 نرخ مرجع FX | PARTIAL | `lib/modules/definitions.ts` `fx_reference_rates` | adapter/صف تأیید ادمین پیاده نشد |
| 15 باز/بسته فروشگاه | FAIL | — | job هفتگی تهران + قیمت تأییدشده در ensureRecurringJobs نیست |
| 16 تاریخچه/فاکتور | DONE | `app/panel/account/orders/[id]/page.tsx`؛ `lib/datetime/format-tehran-fa.ts` | مالکیت؛ snapshot؛ چاپ CSS؛ شمسی تهران |
| 17 Partner API v1 | PARTIAL | `app/api/v1/orders/[id]/route.ts`؛ `docs/partner-api.md` | GET سفارش؛ webhook HMAC/retry/dedupe ناقص |
| 18 نقش/ممیزی/CSV | PARTIAL | `lib/auth/access-matrix.ts` 1–28 | ماتریس مرکزی؛ viewer audit و CSV سفارش‌ها نیست |
| 19 مصرف سهمیه | PARTIAL | `lib/entitlements/access.ts` 34–69؛ `app/panel/account/usage/page.tsx` | consume اتمیک؛ صفحه مشتری؛ گزارش ادمین مصرف نیست |
| 20 تست smoke | DONE | `test/*.test.mjs`؛ `scripts/smoke-http.mjs`؛ `scripts/reports/mission-20-collect.mjs` | ۷ تست pass؛ smoke ۱۹ هش + HTTP — `tests.md` |

## tsc

۱۴ خطا در ۷ route قفل — `tsc.txt`

## هش‌های قفل

`/`, `/about.html`, `/contact.html` مطابق baseline — `hashes.md` (۱۹ مسیر)

## HTTP بدون DATABASE_URL (smoke)

| مسیر | کد |
|------|-----|
| /panel | 307 |
| /payment-required | 402 |
| /portrait-shop، payment-result، pay | 404 |
| POST /api/telegram/webhook | 403 |
| POST `/api/webhooks/telegram/orders` | 410 |
| POST `/api/webhooks/bale/orders` | 501 |
| ناشناخته | 404 |

## نیازمند تصمیم (پیاده‌سازی نشد)

- proration در ارتقا
- کوپن و تخفیف
- سیاست sitemap فروشگاه (فعلاً noindex)

## توقف‌ها

- شاخه‌های ۱۱–۱۳ و ۱۵: دامنه عملیات/رمزنگاری بدون UI کامل
- اسکرین‌شات Network (شاخه ۶)
- اتصال کامل اعلان درون‌پنلی به رویداد پرداخت/تحویل/تیکت