# functions.md — مأموریت ۲۹

## تغییرات اجرایی (مسیر فراخوانی دارد)

| حوزه | فایل‌های کلیدی |
|------|----------------|
| کروم سایت | `lib/site-chrome/site-header.tsx`, `site-footer.tsx`, `site-layout.tsx`, `site-auth-button.tsx` |
| گروه مسیر `(site)` | `app/(site)/layout.tsx`, صفحات عمومی incl. `ai-chatbot`, `career`, `project/details` |
| حذف تداخل route | حذف `app/*.html/page.tsx` برای chatbot/career/project-details |
| فونت | `lib/site-font/build-css.mjs`, `lib/portrait-chrome/assets-head.tsx`, حذف `@import` از CSS قالب |
| DB قطع | `lib/modules/registry.ts`, `lib/api/readiness.ts` |
| SMS lease | `lib/jobs/sms-process-outbox.ts`, `lib/sms/map-outbox-row.ts` |
| seed محافظ | `lib/db/test-database-guard.ts`, `db/scripts/seed-test.mjs` |
| subscribe | `app/api/email/subscribe/route.ts` (سقف سراسری بعد از per-addr/IP) |
| captcha تماس | `lib/cms-site/contact-form-public.tsx` — `challenge=` |
| 404 | `app/not-found.tsx` + `SiteLayout` |
| تماس breadcrumb | `lib/cms-site/contact-public-ui.tsx` |
| نمودار KPI | `lib/panel/dashboard-kpi.ts` (`generate_series`) |

## بدون اتصال UI کامل / کد مرده

- `enqueueMarketingCampaignForConfirmed` — بدون UI (یافته ۱۶)
- `scripts/preflight.mjs`, `scripts/perf-check.mjs`, `scripts/e2e.mjs` — وجود ندارد
- blog/projects slug از DB — فقط legacy main