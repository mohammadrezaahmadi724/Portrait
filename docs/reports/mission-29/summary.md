# summary.md — مأموریت ۲۹ (پایه commit 19a13b1)

گزارش واحد پایان دور. `PORTRAIT_VERIFY_REPORT=docs/reports/mission-29`.

## جدول ۵۰ شاخه

| # | شاخه | وضعیت | محل / دلیل | روش اثبات |
|---|------|--------|------------|-----------|
| 1 | فهرست و url-map | **DONE** | `docs/reports/mission-29/url-map.md` | سند |
| 2 | اسکرین‌شات پایه پیش از تغییر | **FAIL** | بدون puppeteer؛ پکیج ممنوع | `visual-parity.md` |
| 3 | Header مشترک React | **PARTIAL** | `site-header.tsx` — منوی ساده، بدون مگامنو کامل index | مرورگر `/` snapshot MCP |
| 4 | دکمه ورود/پنل | **DONE** | `site-auth-button.tsx` → `/api/user/v1/whoami` | کد + fetch کلاینت |
| 5 | Footer مشترک | **PARTIAL** | `site-footer.tsx` — ساده‌شده vs team.html | مرورگر فوتر تماس/404 |
| 6 | `(site)/layout` + CSS | **DONE** | `app/(site)/layout.tsx`, `assets-head` | `curl`/مرورگر `lang=fa` |
| 7 | ISR / revalidate | **PARTIAL** | برخی مسیرها؛ تست ذخیره→تازه کامل نشد | نیاز DB + پنل |
| 8 | صفحه اصلی `/` | **PARTIAL** | `LegacyStyleOneMain` + `public/index.html` | MCP `/` 200 |
| 9 | about / team | **PARTIAL** | legacy main | route 301 + صفحه |
| 10 | ai-marketing / ai-chatbot | **PARTIAL** | marketing legacy؛ chatbot sections | `(site)/ai-chatbot` |
| 11 | blog / blog-details | **PARTIAL** | بدون `/blog/[slug]` از articles | 301 `blog-details.html` |
| 12 | privacy / terms | **PARTIAL** + **نیازمند تصمیم** | پیش‌نویس برچسب‌دار | `/privacy-policy` |
| 13 | project / details | **PARTIAL** | details از CMS؛ لیست legacy | `(site)/project/details` |
| 14 | service / details | **PARTIAL** | legacy؛ shop slug کامل نیست | `(site)/service` |
| 15 | career | **PARTIAL** | breadcrumb درست؛ اسلایدر برند بررسی نشد | `(site)/career` |
| 16 | a.params / e / index04b9 | **DONE** | 410/410/301 | `verify-pages` 410 |
| 17 | حذف نهایی HTML + baseline | **PARTIAL** | فایل‌ها باقی | `html-lock-lift.md` |
| 18 | perf-check.mjs | **FAIL** | فایل نیست | `performance.md` |
| 19 | آبشار فونت | **PARTIAL** | Yekan CDP OK؛ Kalameh همه‌جا نشد | MCP `Runtime.evaluate` `/` |
| 20 | فونت پنل/login | **PARTIAL** | کد CSS؛ اثبات مرورگر کامل نشد | — |
| 21 | DB قطع ready/contact | **PARTIAL** | try/catch registry + readiness | `test/` بدون DB اگر موجود |
| 22 | captcha altcha | **PARTIAL** | `challenge=` در تماس | مرورگر: فرم با ماژول خاموش |
| 23 | فرم تماس UI | **PARTIAL** | breadcrumb/برچسب موبایل؛ فرم نیاز ماژول | `/contact` MCP |
| 24 | 404 / error | **DONE** | `not-found.tsx` + SiteLayout | screenshot `404-desktop-1280.png` |
| 25 | proration build segments | **PARTIAL** | تست upgrade قدیمی؛ snapshot چندبخشی باز | `test/proration*.mjs` |
| 26 | brute-force captcha | **PARTIAL** | `login-rate-limit` موجود؛ اثبات N از پنل نشد | — |
| 27 | OTP در /login | **FAIL** | اثبات e2e نشد | — |
| 28 | ویرایشگر پنل + CRUD مقاله/پروژه | **FAIL** | CRUD کامل مقاله/پروژه نشد | — |
| 29 | CSP enforce | **FAIL** | config دست نخورده | `next-config-exception.md` |
| 30 | preflight.mjs | **FAIL** | وجود ندارد | — |
| 31 | ایمیل / کمپین / subscribe | **PARTIAL** | subscribe ترتیب limit؛ UI کمپین مرده | `test/` subscribe اگر هست |
| 32 | SMS صف + OTP | **PARTIAL** | lease + map؛ تست Postgres یکپارچه نشد | `test/map-sms-outbox-row.test.mjs` |
| 33 | پایش پنل | **FAIL** | تکمیل نشد | — |
| 34 | اشتراک جزئیات پنل | **FAIL** | فقط فهرست از قبل | — |
| 35 | approval workflow | **FAIL** | — | — |
| 36 | نمودار ERP | **PARTIAL** | `generate_series` در dashboard-kpi | کد |
| 37 | e2e واقعی puppeteer | **FAIL** | اسکریپت تجمیعی نیست | `tests.md` |
| 38 | a11y واقعی | **FAIL** | فقط lang/dir قدیمی | — |
| 39 | cpanel.md | **PARTIAL** | فایل موجود؛ به‌روز کامل دور ۲۹ نشد | `docs/deploy/cpanel.md` |
| 40 | دیپلوی/cron نمونه | **PARTIAL** | — | deploy docs |
| 41 | post-deploy-smoke | **FAIL** | روی build اجرا نشد | `build-check.md` |
| 42 | backup/restore | **FAIL** | اثبات DB تست نشد | — |
| 43 | uat-fa.md | **FAIL** | به‌روز دور ۲۹ نشد | — |
| 44 | ادمین اول / ماژول‌ها | **PARTIAL** | اسکریپت‌های قبلی | — |
| 45 | deploy-readiness | **DONE** | این فایل + جدول بالا | سند |
| 46 | build کپی TEMP | **FAIL** | اجرا نشد | `build-check.md` |
| 47 | seed تست + محافظ | **PARTIAL** | guard + تست واحد | `test/test-database-guard.test.mjs` |
| 48 | اسکرین‌شات کامل | **FAIL** | فقط 404 | `screenshots.md` |
| 49 | ممیزی خود | **PARTIAL** | tsc 0, tests 56 pass; verify FAIL; audit mirror خطا | `tsc.txt`, `tests.md` |
| 50 | گزارش نهایی | **DONE** | `docs/reports/mission-29/*` | این فایل |

## خلاصه عددی

- **DONE:** 6
- **PARTIAL:** 28
- **FAIL:** 14
- **نیازمند تصمیم (در شاخه‌ها):** حقوقی (۱۲)، Kalameh (۱۹–۲۰)، patch Next (۴۵)، bounce/coupon/… (طبق پرامپت)

## اقدام فوری پیش از تست PM

1. تکمیل شاخه ۱۷: baseline جدید + حذف `page-source` و `public/index.html`
2. روشن کردن `contact_form` روی محیط تست و اثبات captcha در مرورگر
3. مگامنو/فوتر تأییدشده یا پذیرش انحراف بصری
4. build در `%TEMP%\portrait-build-check-29`
5. `/blog/[slug]` و `/projects/[slug]` از CMS

## تست‌های خودکار

```
node --test test/*.test.mjs  → 56 pass (docs/reports/mission-29/tests.md)
npx tsc --noEmit --incremental false  → 0 خطا (tsc.txt)
PORTRAIT_VERIFY_REPORT=docs/reports/mission-29 node scripts/verify-pages.mjs  → OVERALL=FAIL
```