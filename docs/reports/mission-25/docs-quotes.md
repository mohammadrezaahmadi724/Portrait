# docs-quotes — 2025-12-05

## زرین‌پال Reverse

منبع: https://www.zarinpal.com/docs/paymentGateway/moreFeatures/reverse

- «`POST https://payment.zarinpal.com/pg/v4/payment/reverse.json`»
- بدنه: `merchant_id`, `authority`
- پاسخ موفق: `code: 100`, `message: Reversed`
- «نهایت ۳۰ دقیقه» (نقل از همان صفحه؛ اعمال در `zarinpal-reverse.ts` هنوز نیازمند هم‌راستاسازی کامل)

## RFC 8058

`List-Unsubscribe-Post: List-Unsubscribe=One-Click` — هدرهای `list-unsubscribe-headers.ts`

## nodemailer 10

- CHANGELOG 2.6.0: `disableFileAccess`, `disableUrlAccess`
- 10.0.0: Node ≥20، تایپ داخلی — `@types/nodemailer` حذف شد

## sms.ir

نیازمند بررسی — polling در این اجرا پیاده نشد.