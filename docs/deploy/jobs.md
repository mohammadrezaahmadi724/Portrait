# Jobها و worker (مستقل از هاست)

## اجرای فعلی

`POST /panel/api/queue/process` با هدر `Authorization: Bearer $CRON_SECRET` — جزئیات `docs/ops/CRON.md`.

## پردازشگرهای اصلی

| job | فایل |
| --- | --- |
| fulfill سفارش | `lib/jobs/fulfill-order.ts` |
| outbox ایمیل | `lib/email/process-outbox.ts` |
| outbox پیامک | `lib/jobs/sms-process-outbox.ts` |
| reconcile زرین‌پال | `lib/jobs/reconcile-zarinpal-payments.ts` |
| cancel stale orders | `lib/jobs/cancel-stale-orders.ts` |
| گزارش روزانه | `lib/jobs/daily-user-staff-report.ts` |

## گزینه‌های تولید (نیازمند تصمیم)

1. **Cron بیرونی** هر N دقیقه endpoint صف را صدا بزند (idempotent با قفل DB).
2. **فرایند بلندمدت** همان handlers را در حلقه با sleep فراخوانی کند.

هم‌زمانی: handlerها باید با `SKIP LOCKED` / idempotency key امن بمانند؛ جزئیات per-job در کد همان فایل.