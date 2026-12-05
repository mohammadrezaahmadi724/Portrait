# Partner API v1

## GET /api/v1/orders/:id

فقط سفارش‌های همان partner (فیلد `partner_id`).

احراز هویت: همان هدر `Authorization` موجود در `POST /api/v1/orders`.

## Webhook خروجی (ماژول `partner_webhooks` — پیش‌فرض خاموش)

- امضا: `HMAC-SHA256` روی رشته `{timestamp}.{body}` با secret اختصاصی partner (ذخیرهٔ رمزشده — **نیازمند بررسی** فیلد DB).
- هدرها: `X-Portrait-Timestamp` (unix seconds)، `X-Portrait-Signature` (hex)
- بدنه JSON: `{ "event", "payload", "timestamp" }`
- retry: صف `partner_webhook_deliver` با backoff در `lib/partner/deliver-webhook.ts`؛ enqueue از `lib/partner/webhook-outbound.ts`