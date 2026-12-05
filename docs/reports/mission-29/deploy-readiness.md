# deploy-readiness.md — مأموریت ۲۹

## چک‌لیست go-live

| مورد | وضعیت |
|------|--------|
| حذف کامل HTML خام | **PARTIAL** — `public/index.html` و `page-source/` باقی‌اند |
| `tsc` 0 خطا | **DONE** — `docs/reports/mission-29/tsc.txt` |
| `node --test test/*.test.mjs` | **DONE** — ۵۶ pass (`tests.md`) |
| `verify-pages` OVERALL=PASS | **FAIL** — `verify-pages.txt` |
| CSP enforce | **PARTIAL** |
| patch اجباری Next 16.5.x امنیتی | **نیازمند تصمیم/اقدام PM** قبل از go-live (در این دور ارتقا نشد) |
| HTTPS + HSTS | **نیازمند هاست** |
| cron `CRON_SECRET` | مستند `docs/deploy/cpanel.md` — به‌روز جزئی در دور ۲۹ کامل نشد |
| مجوز فونت Kalameh | **نیازمند تصمیم** |
| متن حقوقی نهایی | **نیازمند تصمیم** — پیش‌نویس برچسب‌دار |
| پشتیبان Postgres | `docs/ops/` — اسکریپت بازیابی روی DB تست اثبات نشد |

## کارهای مدیر پروژه روی cPanel/LiteSpeed

1. Node **24.22.3** در Setup Node.js App
2. env از `.env.example` (بدون commit `.env`)
3. `npm ci` + `npm run build` روی سرور (یا آرتیفکت از CI)
4. `node scripts/preflight.mjs` — **پس از افزودن اسکریپت در دور بعد**
5. migrate روی DB تولید (خود PM، نه Cursor)
6. cron: صف ایمیل، SMS، queue — `curl -X POST` + `Authorization: Bearer $CRON_SECRET`
7. روشن‌کردن ماژول‌ها برای UAT: `contact_form`, `auth_otp`, `captcha`, CMS، shop
8. تست دستی `docs/qa/uat-fa.md` — **فایل UAT در دور ۲۹ به‌روز کامل نشد**
9. patch امنیتی Next قبل از ترافیک واقعی