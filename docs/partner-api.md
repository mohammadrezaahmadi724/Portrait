# Partner API v1

## GET /api/v1/orders/:id

فقط سفارش‌های همان partner (فیلد `partner_id`).

احراز هویت: همان هدر `Authorization` موجود در `POST /api/v1/orders`.

## Webhook خروجی (ماژول `partner_webhooks` — پیش‌فرض خاموش)

- امضا: `HMAC-SHA256` روی رشته `{timestamp}.{body}` با secret اختصاصی partner (ستون `webhook_secret_ciphertext` در migration 0006؛ رمزگشایی هنگام تحویل).
- هدرها: `X-Portrait-Timestamp` (unix seconds)، `X-Portrait-Signature` (hex)
- بدنه JSON: `{ "event", "payload", "timestamp" }`
- **تأیید امضا برای گیرنده:** مقدار هدر `X-Portrait-Signature` باید با `HMAC-SHA256(secret, X-Portrait-Timestamp + "." + rawBody)` و خروجی hex مقایسه شود (همان `lib/partner/webhook-sign.ts` → `signPartnerWebhook`). timestamp قدیمی را رد کنید (سیاست skew — نیازمند تصمیم).
- retry: صف `partner_webhook_deliver` با backoff در `lib/partner/deliver-webhook.ts` و `rescheduleJob`؛ enqueue از `lib/partner/webhook-outbound.ts`