# Jobها و cron cPanel

## Endpoint صف

`POST /panel/api/queue/process` با `Authorization: Bearer $CRON_SECRET` — جزئیات `docs/ops/CRON.md`.

## فهرست handlerها (فایل:خط تقریبی)

| Job / handler | فاصله پیشنهادی | idempotency / هم‌زمانی | فایل |
| --- | --- | --- | --- |
| fulfill سفارش | پس از پرداخت (event) | تراکنش + `onConflict` renewal | `lib/jobs/fulfill-order.ts:29` |
| outbox ایمیل | هر ۲–۵ دقیقه | صف با lease | `lib/email/process-outbox.ts` |
| outbox پیامک | هر ۲–۵ دقیقه | `SKIP LOCKED` / lease | `lib/jobs/sms-process-outbox.ts` |
| reconcile زرین‌پال | هر ۱۵–۳۰ دقیقه | کلید dedupe پرداخت | `lib/jobs/payment-reconcile.ts` |
| cancel stale orders | هر ۱۵ دقیقه | TTL سفارش | `lib/jobs/cancel-stale-orders.ts` |
| partner webhook | هر ۵ دقیقه | dedupe `partner_webhook_queue` | `lib/jobs/partner-webhook-job.ts` |
| rate limit cleanup | روزانه | حذف bucket قدیمی | `lib/jobs/rate-limit-cleanup.ts` |
| shop weekly tehran | هفتگی | گزارش زمان‌بندی | `lib/jobs/shop-weekly-tehran.ts` |
| order receipt notify | پس از پرداخت | یک‌بار per order | `lib/jobs/order-receipt-notify.ts` |
| ensure recurring | هر ۶ ساعت | قفل اشتراک | `lib/jobs/ensure-recurring.ts` |
| گزارش روزانه پرسنل | روزانه | job داخلی | `lib/jobs/daily-user-staff-report.ts` |
| shop queue handlers | همراه process-queue | ساعت/قیمت/کانال | `lib/jobs/shop-queue-handlers.ts:21` |

## اجرای دستی

`node scripts/run-jobs-once.mjs` (SSH)

## نمونه crontab (بدون secret واقعی)

```cron
*/5 * * * * curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://example.com/panel/api/queue/process
```