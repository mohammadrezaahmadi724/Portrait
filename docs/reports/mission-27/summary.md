# Mission 27 — summary

**تست:** ۳۴ → **۳۹** (همه pass، `tests.md`). **tsc:** ۱۴ خطا (قفل route). **verify-pages:** OK.

| # | شاخه | وضعیت | مرجع |
| --- | --- | --- | --- |
| 1 | کش فوتر stale | DONE | `lib/site-settings/contact-cache.ts` |
| 2 | یک منبع defaults | DONE | `defaults.ts` + `sync-contact.mjs` + `site-settings-defaults-parity.test.mjs` |
| 3 | تنظیمات اتمی + revision | DONE | `settings/actions.ts` تراکنش + بازگردانی |
| 4 | bdi تلفن + rebaseline | DONE | `site-footer.js:applyContactPatchToFooterHtml`, `hash-baseline.json` |
| 5 | renew همان now | DONE | `renew-billing-preview.ts`, `fulfill-order.ts` |
| 6 | proration چند renewal | PARTIAL | `build-proration-segments.ts` — تست ۳ renewal عددی ناقص |
| 7 | ورود بدون قفل حساب | PARTIAL | `login-rate-limit.ts` backoff — پنل API هنوز backoff ندارد |
| 8 | کیفیت تست | PARTIAL | regex حذف؛ SWR تست قراردادی |
| 9 | verify-pages | DONE | ۴ مسیر HTML + حذف contact از hash-baseline |
| 10 | contact UI | PARTIAL | breadcrumb/کارت قالب؛ visual-diff نشد |
| 11–14 | مهاجرت ۴ صفحه | FAIL | — |
| 15 | site-pages editor | FAIL | — |
| 16 | megamenu editor | FAIL | — |
| 17 | کمپین HMAC | FAIL | — |
| 18 | subscribe سراسری | FAIL | — |
| 19 | SMS lease | FAIL | — |
| 20 | ops / manual refund | FAIL | — |
| 21 | env.md | PARTIAL | `docs/deploy/env.md` |
| 22 | validate-env | PARTIAL | `lib/env/validate-env.ts` — instrumentation نشد |
| 23 | /api/health | DONE | `app/api/health/route.ts` + تست |
| 24 | migrations.md | DONE | `docs/deploy/migrations.md` |
| 25 | jobs.md | DONE | `docs/deploy/jobs.md` |
| 26 | security-headers | PARTIAL | `docs/deploy/security-headers.md` |
| 27 | لاگ ماسک | PARTIAL | `safe-error-log.ts`, `error.tsx` |
| 28 | build جدا | FAIL | `build-check.md` STOPPED |
| 29 | checklist | DONE | `docs/deploy/checklist.md` |
| 30 | smoke/screenshot | FAIL | screenshots STOPPED |

## نیازمند تصمیم

هاست، OTP، captcha، فرم تماس عمومی، CSP/HSTS در فایل قفل، worker دائم vs cron، `PARTNER_WEBHOOK_SECRET_ENCRYPTION_KEY`.