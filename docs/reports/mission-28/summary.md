# مأموریت ۲۸ — خلاصه (در حال اجرا)

پایه: `198a70a`. آخرین به‌روزرسانی گزارش: گروه الف (شاخه‌های ۱–۹) — پیاده‌سازی اولیه؛ شاخه‌های ۱۰–۵۰ **باز**.

## جدول شاخه‌ها

| # | عنوان | وضعیت | شواهد (فایل:خط) |
|---|--------|--------|------------------|
| 1 | کش تماس globalThis + sync-contact | DONE | `lib/site-settings/contact-cache.mjs:4`, `sync-contact.ts:13`, `instrumentation.ts:5`, `warm-contact.ts:5` |
| 2 | proration پس از تمدید زودهنگام | DONE | `lib/subscriptions/build-proration-segments.ts:46`, `test/proration-early-renew.test.mjs:4` |
| 3 | قفل سراسری ورود | DONE | `lib/auth/login-rate-limit.ts:15`, `login-rate-limit-policy.ts:4`, `app/login/actions.ts:17` |
| 4 | health / ready | DONE | `app/api/health/route.ts:8`, `app/api/ready/route.ts:6`, `lib/api/readiness.ts:8` |
| 5 | کیفیت تست‌ها | PARTIAL | `test/api-health.test.mjs`, `test/sync-contact-cache.test.mjs`; fulfill-order renew test **ندارد**؛ `template-activation` فقط hash |
| 6 | /contact.html UI | DONE | `lib/cms-site/contact-public-ui.tsx:6`, `portrait-pages-rtl.css:96` |
| 7 | تنظیمات پنل | DONE | `settings/actions.ts:14`, `settings/page.tsx:52`, `lib/panel/nav.ts:9` |
| 8 | env + لاگ | FAIL | env validation گسترش نیافته؛ `log-audit.md` **ندارد** |
| 9 | سندها + verify-pages | PARTIAL | `scripts/verify-pages.mjs:8`; `docs/deploy/jobs.md` **به‌روز نشده**؛ `check-doc-paths.mjs` **ندارد** |
| 10–50 | بقیه | FAIL/PENDING | — |

## نیازمند تصمیم (بدون تغییر در این دور)

- دکمهٔ ورود در هدر HTML مشترک
- مجوز وب فونت Kalameh
- rebaseline فونت در صورت دست زدن به فایل‌های قفل

## تست و tsc

- `node --test test/*.test.mjs`: **43 pass** — خروجی کامل در `tests-run.txt`
- `npx tsc --noEmit --incremental false`: **14 خطا** (۷ route قفل) — `tsc.txt`

## گزارش زنده کش تماس

`contact-cache-live.md` — **PARTIAL** (نیاز به curl قبل/بعد با dev + DB؛ هنوز ثبت نشده).