# مستندات نقل‌قول‌شده

## RFC 8058 — One-Click Unsubscribe

> List-Unsubscribe-Post: List-Unsubscribe=One-Click

منبع: https://www.rfc-editor.org/rfc/rfc8058

وضعیت پیاده‌سازی کمپین: هنوز `mintEmailUnsubscribeToken` در enqueue صدا زده نمی‌شود — شاخه ۱۲ FAIL.

## sms.ir

Polling وضعیت outbox: نیازمند اتصال کامل `lib/jobs/sms-process-outbox.ts` به `locked_until` — شاخه ۱۴ PARTIAL (اسکیما ۰۰۰۸ موجود؛ lease guard در این تحویل کامل نشد).