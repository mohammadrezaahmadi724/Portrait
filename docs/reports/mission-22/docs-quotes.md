# docs-quotes.md — مأموریت ۲۱

## زرین‌پال — Reverse

منبع: [لیست خطاها](https://www.zarinpal.com/docs/paymentGateway/errorList.html)

| type | code | EN | شرح فارسی |
| PaymentReverse | -60 | Session can not be reversed with bank. | امکان ریورس کردن تراکنش با بانک وجود ندارد |
| PaymentReverse | -61 | Session is not in success status. | تراکنش موفق نیست یا قبلا ریورس شده است |
| PaymentReverse | -62 | Terminal ip limit must be active. | آی پی درگاه ست نشده است |
| PaymentReverse | -63 | Maximum time for reverse this session is expired. | حداکثر زمان (۳۰ دقیقه) برای ریورس کردن این تراکنش منقضی شده است |

پیاده‌سازی: `lib/payments/zarinpal-adapter.ts` → `reverse.json`؛ پنجره ۳۰ دقیقه در `lib/payments/zarinpal-reverse.ts`.

## sms.ir — REST

منبع: [REST API sms.ir](https://sms.ir/rest-api/)

- Base: `https://api.sms.ir/v1`
- احراز هویت: هدر `X-API-KEY` (کلید در query ممنوع)
- Verify: `POST /send/verify` — بدنه `{ mobile, templateId, parameters: [{ name, value }] }`
- طول value پارامتر: حداکثر ۲۵ کاراکتر — کد **114** «طول رشته مقدار پارامتر، بیش از حد مجاز»
- کد **113** قالب یافت نشد؛ **102** اعتبار کافی نیست؛ **20** تعداد درخواست بیش از حد / **HTTP 429** → retry
- کد **1** عملیات با موفقیت انجام شد (بدنه JSON)
- Polling: `GET /send/{messageId}` — webhook تحویل ندارد (**نیازمند بررسی** برای نگاشت وضعیت‌های پاسخ)

## RFC — List-Unsubscribe

- RFC 2369: هدر `List-Unsubscribe`
- RFC 8058: `List-Unsubscribe-Post: List-Unsubscribe=One-Click`

پیاده‌سازی: `lib/email/list-unsubscribe-headers.ts`