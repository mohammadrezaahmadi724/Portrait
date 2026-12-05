# rate limits

| محل | سیاست | فایل |
|-----|--------|------|
| ورود | per-email backoff + هشدار سراسری بدون block موفق | `lib/auth/login-rate-limit.ts` |
| ALTCHA | چالش در `/api/altcha/challenge` | `lib/captcha/altcha.ts` |
| تلگرام webhook | rate limit | `lib/telegram/webhook-rate-limit.ts` |
| subscribe ایمیل | per-IP bucket | `lib/email/subscribe-rate-limit.ts` |
| پاکسازی | job `rate_limit_cleanup` | `lib/jobs/rate-limit-cleanup.ts` |

سقف subscribe سراسری: **PARTIAL** — نیازمند تصمیم PM.