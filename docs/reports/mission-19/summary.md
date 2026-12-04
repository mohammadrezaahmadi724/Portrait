# summary.md — مأموریت ۱۹

| # | وضعیت | فایل / خط (نمونه) | یادداشت |
|---|--------|-------------------|---------|
| 1 tsc + callback | DONE | `app/api/payments/callback/zarinpal/route.ts` 19–36؛ `lib/payments/service.ts` 138+ | union؛ HTML فارسی؛ redirect با `SITE_URL` |
| 2 بازیابی زرین‌پال | DONE | `lib/payments/payment-reconcile-verify.ts`؛ `lib/jobs/payment-reconcile.ts` | verify_pending؛ reconcile کد 100/101 |
| 3 idempotency پس از پرداخت | DONE | `db/schema/queue.ts` 36؛ `lib/payments/post-order-enqueue.ts`؛ `lib/jobs/fulfill-order.ts` | dedupe_key؛ renewals؛ wallet requeue |
| 4 checkout | DONE | `lib/checkout/website-checkout.ts` 129+؛ `lib/store/order-engine.ts` 82+ | payOrRedirect؛ zp-{orderId}-{n}؛ nonce اجباری |
| 5 تمدید/ارتقا | DONE | `lib/store/purchase-gate.ts` 14+؛ `lib/subscriptions/lifecycle.ts` 110+ | بدون proration (نیازمند تصمیم) |
| 6 قیمت‌گذاری | DONE | `lib/store/pricing-resolve.ts` 1+؛ `lib/money/decimal-rial.ts` | USD numeric؛ FX effectiveAt |
| 7 توکن قالب | DONE | `app/panel/api/account/template-token-once/route.ts`؛ `app/panel/account/tokens/page.tsx` | POST؛ UPDATE atomic |
| 8 توکن پارتنر | DONE | `app/panel/api/partner/one-time-token/route.ts` 7+؛ `app/panel/(dash)/partner/actions.ts` 37 | path کوکی یکسان |
| 9 cron jobs | DONE | `lib/jobs/ensure-recurring.ts`؛ `app/panel/api/queue/process/route.ts` 7+ | timingSafeEqual؛ TTL بدون پیش‌فرض |
| 10 ادمین فروشگاه | PARTIAL | `lib/store/admin-audit.ts`؛ `app/panel/(dash)/store/actions.ts` | BigInt audit؛ اعتبارسنجی/CRUD کامل همه موجودیت‌ها ناقص |
| 11 chrome | PARTIAL | `lib/portrait-chrome/absolutize-urls.ts`؛ `portrait-shop.css` 22+؛ `shop-shell.tsx` | اسکرین‌شات 1280/390 و Network در گزارش انجام نشد |
| 12 تلگرام | DONE | `app/api/telegram/webhook/route.ts` 41+؛ `lib/telegram/process-update.ts`؛ `app/portrait-shop/pay/page.tsx` | |
| 13 انتشار کانال | PARTIAL | `lib/jobs/shop-queue-handlers.ts` 118+ | ارسال واقعی؛ preview ادمین برای قیمت جدا |
| 14 قیمت ربات | PARTIAL | `lib/jobs/shop-queue-handlers.ts` 88+ | لیست DB؛ تأیید ادمین→صف ۱۳ ناقص |
| 15 دانلود اشتراک | DONE | `lib/downloads/signed-url.ts` 44+ | بدون سفارش ساختگی |
| 16 دسته + TOC | PARTIAL | `app/portrait-shop/c/[slug]/page.tsx`؛ `lib/content/article-toc.ts` | فیلتر/مرتب‌سازی نامبرلند ناقص؛ TOC در UI وصل نشد |
| 17 اعلان/تیکت | PARTIAL | `app/panel/(dash)/reports/page.tsx` | اعلان درون‌پنلی/تیکت UX کامل نشد |
| 18 گزارش ادمین | PARTIAL | `lib/reports/commerce-snapshot.ts`؛ `app/panel/(dash)/reports/page.tsx` 14+ | DB واقعی بخشی؛ بار سرور موجود |
| 19 migration 0003 | DONE | `db/migrations/0003_smooth_bucky.sql`؛ `migration-0003.sql.md` | `npm run db:generate`؛ migrate نزد |
| 20 IP + Disposition | DONE | `lib/http/client-ip.ts`؛ `lib/http/content-disposition.ts` | TRUST_PROXY_HOPS بدون پیش‌فرض |

## tsc

14 خطا در ۷ route قفل — `tsc.txt`

## هش‌های قفل

`/` و `/about.html` و `/contact.html` مطابق مقادیر مأموریت — `hashes.md`

## HTTP بدون DATABASE_URL

| مسیر | کد |
|------|-----|
| /panel | 307 |
| /payment-required | 402 |
| /portrait-shop | 403 (بدون DB در این اجرا؛ انتظار 404 با ماژول خاموش) |
| POST /api/telegram/webhook | 403 |
| `/api/webhooks/telegram/orders` | 410 |
| `/api/webhooks/bale/orders` | 501 |
| ناشناخته | 404 |

## نیازمند بررسی

- حداقل مبلغ رسمی زرین‌پال در برابر `10000` ریال
- اجرای `0002` روی DB قبل از `0003`
- اسکرین‌شات و Network مأموریت ۱۱
- preview تأیید قیمت ربات → صف انتشار
- adapter بله/روبیکا/ایتا با 501

## نیازمند تصمیم

- ارتقای اشتراک: قیمت کامل بدون proration (`lib/subscriptions/lifecycle.ts`)
- `TRUST_PROXY_HOPS` در production

## توقف‌ها

- شاخه‌های ۱۰–۱۱–۱۳–۱۴–۱۶–۱۷–۱۸ به‌صورت PARTIAL باقی ماندند (دامنه بزرگ CRUD/UI)