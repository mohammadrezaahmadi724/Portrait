# summary.md — مأموریت ۳۰ (پایه 5cbe70f)

`PORTRAIT_VERIFY_REPORT=docs/reports/mission-30`

**مسیر رمز تست (پس از اجرای شاخه ۴۵):** `.local/test-credentials.md` (در git نیست؛ `git check-ignore -v` → `.gitignore:2:.local/`)

## جدول ۵۰ شاخه

| # | موضوع | وضعیت | محل / دلیل | اثبات |
|---|--------|--------|------------|--------|
| 1 | ابزار مرورگر بدون پکیج | **DONE** | `scripts/browser/*` | `browser-tool.md`, screenshots |
| 2 | baseline تصویری ۱۵×۲ | **PARTIAL** | `legacy-baseline-server.mjs`؛ مجموعه کامل گرفته نشد | server + 2 shot |
| 3 | visual-diff | **FAIL** | decoder/CDP diff کامل نیست | — |
| 4 | JS قالب در layout | **DONE** | `template-scripts.tsx`, `site-layout.tsx` | اسکریپت‌های `/assets/js/` در layout |
| 5 | Header وفادار | **DONE** | `faithful-header.tsx` + `site-header.js` | screenshot home |
| 6 | ورود/پنل session | **DONE** | کوکی `path=/`, `/api/auth/session`, `faithful-header` | `session-cookie.ts:5` |
| 7 | Footer وفادار | **DONE** | `faithful-footer.tsx` + `site-footer.js` | home screenshot |
| 8 | `/` JSX بخش‌ها | **PARTIAL** | هنوز `LegacyStyleOneMain` از fs | بدون innerHTML؛ JSX parser |
| 9 | about JSX | **PARTIAL** | همان | — |
| 10 | team JSX | **PARTIAL** | همان | — |
| 11 | ai-marketing JSX | **PARTIAL** | همان | — |
| 12 | chatbot/career/contact | **PARTIAL** | chrome جدید؛ جزئیات خالی جزئی | contact shot |
| 13 | blog + slug | **PARTIAL** | `blog/[slug]` + loader؛ لیست هنوز legacy | route موجود |
| 14 | project + slug | **PARTIAL** | `project/[slug]` | route موجود |
| 15 | service shop | **FAIL** | `/service/[slug]` نشده | — |
| 16 | حقوقی پیش‌نویس | **PARTIAL** | صفحات از دور قبل | نیازمند تصمیم |
| 17 | URL/sitemap/h1 | **PARTIAL** | `sitemap.ts` تمیز، `index.html` 301؛ h1 همه‌جا نیست | `app/index.html/route.ts` |
| 18 | مسیر asset | **DONE** | `rewrite-legacy-urls.ts` | — |
| 19 | حذف HTML خام | **FAIL** | فایل‌ها باقی | grep legacy |
| 20 | baseline verify PASS | **FAIL** | `OVERALL=FAIL` | verify-tail |
| 21 | captcha سرور | **PARTIAL** | base64 decode `altcha.ts` | تست 57؛ مرورگر تماس کامل نشد |
| 22 | فونت پنل/login | **FAIL** | site-font به layout پنل وصل نشد | — |
| 23 | حذف Google Fonts | **PARTIAL** | حذف `@import` از `public/assets/css/main.css` | grep |
| 24 | proration تست | **FAIL** | buildUpgradeProrationSegments | — |
| 25 | captcha پس از N ورود | **FAIL** | — | — |
| 26 | هدر موبایل | **PARTIAL** | markup موجود؛ اثبات 390 نشده | — |
| 27 | console/network 0 | **FAIL** | جدول کامل نشد | — |
| 28 | /api/ready مستند | **PARTIAL** | رفتار 503 از دور قبل | — |
| 29 | OTP /login | **FAIL** | — | — |
| 30 | IT sms-outbox | **FAIL** | اسکریپت `scripts/it/sms-outbox.mjs` نیست | — |
| 31 | UI کمپین | **FAIL** | — | — |
| 32 | CSP enforce | **FAIL** | `next.config` دست نخورده | — |
| 33 | e2e run-all | **FAIL** | — | — |
| 34 | a11y مرورگر | **FAIL** | — | — |
| 35 | ویرایشگر پنل CRUD | **FAIL** | — | — |
| 36 | اشتراک جزئیات | **FAIL** | — | — |
| 37 | گردش تأیید | **نیازمند تصمیم** / **FAIL** | — | — |
| 38 | نمودار KPI | **PARTIAL** | generate_series از قبل | — |
| 39 | perf-check CDP | **FAIL** | — | — |
| 40 | preflight | **FAIL** | — | — |
| 41 | build TEMP | **FAIL** | `build-check.md` | — |
| 42 | cpanel.md | **PARTIAL** | سند قدیمی | — |
| 43 | cron/smoke | **FAIL** | — | — |
| 44 | backup | **FAIL** | — | — |
| 45 | حساب تست + gitignore | **PARTIAL** | `.gitignore` `.local/`؛ اسکریپت ساخت اجرا نشد | `git check-ignore` |
| 46 | npm audit | **DONE** | `--registry=https://registry.npmjs.org` → 0 | دستور در جلسه |
| 47 | seed UAT | **PARTIAL** | guard از قبل | — |
| 48 | UAT + readiness | **PARTIAL** | `deploy-readiness.md`, `docs/qa/accounts.md` | — |
| 49 | اسکرین‌شات کامل + ممیزی | **FAIL** | نمونه ۲ صفحه | `screenshots.md` |
| 50 | گزارش نهایی | **DONE** | همین پوشه | — |

## خلاصه

- **DONE:** 8 | **PARTIAL:** 22 | **FAIL:** 19 | **نیازمند تصمیم:** در حقوقی/Kalameh/…

## خودکار

```
npx tsc --noEmit --incremental false  → 0 errors (tsc.txt)
node --test test/*.test.mjs           → 57 pass
npm audit --omit=dev --registry=https://registry.npmjs.org → 0
```

## تغییرات مهم کد این دور

- هدر/فوتر وفادار، JS قالب، rewrite URL، حذف `dangerouslySetInnerHTML` بدنه (parser)
- `/api/auth/session`, session cookie `path=/`
- captcha payload base64
- `blog/[slug]`, `project/[slug]`, sitemap تمیز، `/index.html` → `/`
- ابزار `scripts/browser/` بدون پکیج