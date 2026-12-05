# تست‌های واحد — مأموریت ۲۸

## شمارش

| | قبل (مأموریت ۲۷) | بعد (الان) |
|--|-------------------|------------|
| تعداد | 39 | **43** |
| نیاز به سرور زنده | بله (`api-health`) | **خیر** |

## تست‌های جدید/تغییر یافته

- `test/api-health.test.mjs` — لiveness rate limit + cron bearer (`lib/api/liveness-rate-limit.ts`, `lib/api/cron-auth.ts`)
- `test/login-rate-limit.test.mjs` — `login-rate-limit-policy.ts`
- `test/proration-early-renew.test.mjs` — سناریوی ۱٬۶۶۶٬۶۶۷ ریال
- `test/sync-contact-cache.test.mjs` — import واقعی `contact-cache.mjs`
- `test/site-contact-footer.test.mjs` — نرمال‌سازی EOL در fixture

## خروجی کامل آخرین اجرا

فایل: `docs/reports/mission-28/tests-run.txt`