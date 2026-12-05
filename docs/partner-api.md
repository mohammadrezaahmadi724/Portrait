# Partner API v1

## GET /api/v1/orders/:id

فقط سفارش‌های همان partner (فیلد `partner_id`).

احراز هویت: همان هدر `Authorization` موجود در `POST /api/v1/orders`.

## Webhook خروجی (ماژول `partner_webhooks` — پیش‌فرض خاموش)

- امضا: `HMAC-SHA256` روی body خام با secret اختصاصی partner (ذخیرهٔ رمزشده).
- هدر پیشنهادی: `X-Portrait-Signature: sha256=<hex>`
- retry: صف داخلی با `dedupe_key`