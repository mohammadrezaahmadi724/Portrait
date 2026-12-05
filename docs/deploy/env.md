# متغیرهای محیط (مستقل از هاست)

فایل الگو: `.env.example` — در محیط توسعه معمولاً به `.env.local` کپی می‌شود (Next.js متغیرهای `.env.local` را بارگذاری می‌کند). این سند به `.env.example` اشاره دارد.

## همیشه لازم برای اجرای پنل/فروشگاه

| کلید | اجباری | ماژول | خوانده در |
| --- | --- | --- | --- |
| `DATABASE_URL` | بله | هسته | `db/client.ts` |
| `SESSION_SECRET` | بله (≥۱۶ کاراکتر) | auth_temp | `lib/auth/session-cookie.ts` |

## پرداخت

| کلید | اجباری | ماژول | خوانده در |
| --- | --- | --- | --- |
| `ZARINPAL_MERCHANT_ID` | اگر payments روشن | payments | `lib/payments/zarinpal-adapter.ts` |
| `ZARINPAL_SANDBOX` | خیر | payments | همان |
| `ZARINPAL_REVERSE_ENABLED` | خیر | payments | `lib/payments/zarinpal-reverse.ts` |

## ایمیل

| کلید | اجباری | ماژول | خوانده در |
| --- | --- | --- | --- |
| `SMTP_URL` | اگر ارسال | email_* | `lib/email/smtp-adapter.ts` |
| `EMAIL_FROM` | اگر ارسال | email_* | همان |
| `EMAIL_SEND_ENABLED` | خیر | email_* | همان |
| `EMAIL_UNSUBSCRIBE_HMAC_KEY` | اگر کمپین | email_marketing | `lib/email/unsubscribe-token.ts` |

## پیامک (sms.ir)

| کلید | اجباری | ماژول | خوانده در |
| --- | --- | --- | --- |
| `SMS_IR_API_KEY` | اگر SMS | queue_cron | `lib/sms/sms-ir-client.ts` |
| `SMS_IR_LINE_NUMBER` | اگر SMS | queue_cron | همان |

## کرون و صف

| کلید | اجباری | ماژول | خوانده در |
| --- | --- | --- | --- |
| `CRON_SECRET` | اگر queue_cron | queue_cron | `app/panel/api/queue/process` |

## بلااستفاده / نیازمند تصمیم

| کلید | وضعیت |
| --- | --- |
| `PARTNER_WEBHOOK_SECRET_ENCRYPTION_KEY` | در `.env.example` هست؛ در `app/` و `lib/` و `db/` خوانده **نمی‌شود** (رزرو schema/UI آینده). |

اعتبارسنجی هنگام شروع: `lib/env/validate-env.ts` و `GET /api/health`.