# docs-quotes.md — مأموریت ۲۰

## زرین‌پال — لیست خطاها

منبع: [لیست خطاها | مستندات زرین‌پال](https://www.zarinpal.com/docs/paymentGateway/errorList.html)

| type | code | EN | شرح فارسی |
| --- | --- | --- | --- |
| public | -9 | Validation error | خطای اعتبار سنجی 1- مرچنت کد داخل تنظیمات وارد نشده باشد -2 آدرس بازگشت (callbackurl) وارد نشده باشد -3 توضیحات (description ) وارد نشده باشد و یا از حد مجاز 500 کارکتر بیشتر باشد -4 مبلغ پرداختی کمتر یا بیشتر از حد مجاز -5 کد معرف (referrer_id) نامعتبر است |
| public | -10 | Terminal is not valid, please check merchant_id or ip address. | ای پی یا مرچنت کد پذیرنده صحیح نیست. |
| public | -11 | Terminal is not active, please contact our support team. | مرچنت کد فعال نیست، پذیرنده مشکل خود را به امور مشتریان زرین‌پال ارجاع دهد. |
| public | -12 | Too many attempts, please try again later. | تلاش بیش از دفعات مجاز در یک بازه زمانی کوتاه به امور مشتریان زرین پال اطلاع دهید |
| public | -13 | terminal limit reached. | خطای مربوط به محدودیت تراکنش. برای رفع این مورد نسبت به تکمیل مدارک خود با مراجعه به پشتیبانی اقدام نمایید. |
| public | -14 | The callback URL domain does not match the registered terminal domain. | کال‌بک URL با دامنه ثبت شده درگاه مغایرت دارد. |
| public | -15 | Terminal user is suspend : (please contact our support team). | درگاه پرداخت به حالت تعلیق در آمده است، پذیرنده مشکل خود را به امور مشتریان زرین‌پال ارجاع دهد. |
| public | -16 | Terminal user level is not valid : ( please contact our support team). | سطح تایید پذیرنده پایین تر از سطح نقره ای است. |
| public | -17 | Terminal user level is not valid : ( please contact our support team). | محدودیت پذیرنده در سطح آبی |
| public | -18 | The referrer address does not match the registered domain. | امکان استفاده از کد درگاه اختصاصی خود بر روی سایت یا جای دیگری را ندارید |
| public | -19 | Terminal user transactions are banned. | امکان ایجاد تراکنش برای این ترمینال امکان پذیر نیست |
| public | 100 | Success | عملیات موفق |
| PaymentRequest | -40 | Invalid extra params, expire_in is not valid. | |
| PaymentRequest | -41 | Maximum amount is 100,000,000 tomans. | حداکثر مبلغ پرداختی ۱۰۰ میلیون تومان است |
| PaymentVerify | -50 | Session is not valid, amounts values is not the same. | مبلغ پرداخت شده با مقدار مبلغ ارسالی در متد وریفای متفاوت است. |
| PaymentVerify | -51 | Session is not valid, session is not active paid try. | پرداخت ناموفق |
| PaymentVerify | -52 | Oops!!, please contact our support team | خطای غیر منتظره‌ای رخ داده است. پذیرنده مشکل خود را به امور مشتریان زرین‌پال ارجاع دهد. |
| PaymentVerify | -53 | Session is not this merchant_id session | پرداخت متعلق به این مرچنت کد نیست. |
| PaymentVerify | -54 | Invalid authority. | اتوریتی نامعتبر است. |
| PaymentVerify | -55 | manual payment request not found. | تراکنش مورد نظر یافت نشد |
| PaymentReverse | -60 | Session can not be reversed with bank. | امکان ریورس کردن تراکنش با بانک وجود ندارد |
| PaymentReverse | -61 | Session is not in success status. | تراکنش موفق نیست یا قبلا ریورس شده است |
| PaymentReverse | -62 | Terminal ip limit must be active. | آی پی درگاه ست نشده است |
| PaymentReverse | -63 | Maximum time for reverse this session is expired. | حداکثر زمان (۳۰ دقیقه) برای ریورس کردن این تراکنش منقضی شده است |
| PaymentVerify | 101 | Verified | تراکنش وریفای شده است. |

**سقف مبلغ (−41):** حداکثر ۱۰۰٬۰۰۰٬۰۰۰ تومان (= ۱٬۰۰۰٬۰۰۰٬۰۰۰ ریال) — در `lib/payments/zarinpal-adapter.ts` پیش از initiate چک می‌شود.

**Reverse (−63):** حداکثر زمان ۳۰ دقیقه برای ریورس — شاخه ۱۰ ماژول `zarinpal_reverse` (پیش‌فرض خاموش).

## تلگرام Bot API

منبع: [Making requests when getting updates](https://core.telegram.org/bots/api#getting-updates)

> If you're using webhooks, you can perform a request to the Bot API while sending an answer to the webhook. Use either *application/json* or *application/x-www-form-urlencoded* or *multipart/form-data* response content type for passing parameters. Specify the method to be invoked in the *method* parameter of the request.

پاسخ webhook در این پروژه: JSON `{ ok: true }` پس از enqueue؛ `answerCallbackQuery` وقتی `TELEGRAM_SEND_ENABLED=true` در همان درخواست webhook صدا زده می‌شود (`app/api/telegram/webhook/route.ts`).

**sendMessage:** حداکثر ۴۰۹۶ کاراکتر — `lib/telegram/html-escape.ts` (برش امن).

## RFC — X-Forwarded-For

منبع: [RFC 7239](https://www.rfc-editor.org/rfc/rfc7239) (Forwarded HTTP extension)؛ رفتار رایج reverse-proxy: لیست IPها از کلاینت به سمت proxy.

در کد: `lib/http/client-ip.ts` — با `hops=N` اندیس `parts[parts.length - N]`؛ `x-real-ip` فقط با `TRUST_REAL_IP_HEADER=true`.