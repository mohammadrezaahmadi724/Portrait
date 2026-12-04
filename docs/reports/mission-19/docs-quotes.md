# docs-quotes.md

## زرین‌پال — Verify Payment

- مستند: [Verification](https://www.zarinpal.com/docs/paymentGateway/other-methods/verification.html)
- کدهای **موفق**: `100` (اولین verify)، `101` (قبلاً verify شده)
- حداقل مبلغ (ریال): در پیاده‌سازی `10000` ریال (`lib/money/decimal-rial.ts`، `ZARINPAL_MIN_AMOUNT_RIAL`) — **نیازمند بررسی** با جدول رسمی مبلغ حداقل درگاه برای محصول شما
- کدهای **ناموفق قطعی** در کد: `lib/payments/zarinpal-verify-codes.ts` (`ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES`)

## تلگرام Bot API

- مستند: [Making requests when getting updates](https://core.telegram.org/bots/faq#making-requests-when-getting-updates)
  > "If you're using webhooks, you can perform a request to the Bot API while sending an answer to the webhook."
- `answerCallbackQuery`: [answerCallbackQuery](https://core.telegram.org/bots/api#answercallbackquery) — در `lib/telegram/process-update.ts` بلافاصله قبل از کار سنگین صدا زده می‌شود
- `sendMessage` / `sendPhoto`: [sendMessage](https://core.telegram.org/bots/api#sendmessage)، [sendPhoto](https://core.telegram.org/bots/api#sendphoto)
- محدودیت caption عکس: **۱۰۲۴ کاراکتر** (مستند sendPhoto — `caption` Optional; محدودیت طول در بخش Sending files و FAQ message length)
- `parse_mode`: HTML/Markdown طبق همان متدها

## RFC — Content-Disposition

- RFC 6266 — `filename` و quoting
- RFC 5987 — `filename*` با charset UTF-8
- پیاده‌سازی: `lib/http/content-disposition.ts`