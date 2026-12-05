# summary.md — مأموریت ۳۰ (ادامه تا گزارش نهایی)

`PORTRAIT_VERIFY_REPORT=docs/reports/mission-30`

**مسیر رمز تست (پس از اجرا با DB تست):** `.local/test-credentials.md` — در این محیط `.env` نبود؛ `db/scripts/create-test-accounts.mjs` اجرا نشد. `git check-ignore -v .local/test-credentials.md` → `.gitignore:2:.local/`

## خودکار

| دستور | نتیجه |
|--------|--------|
| `npx tsc --noEmit --incremental false` | **0 خطا** (`tsc.txt`) |
| `node --test test/*.test.mjs` | **57 pass** (`tests.md`) |
| `npm audit --omit=dev --registry=https://registry.npmjs.org` | **0** (`audit.txt`) |
| `node scripts/verify-pages.mjs` | **OVERALL=OK** (`verify-pages-output.txt`) |

## جدول ۵۰ شاخه

| # | موضوع | وضعیت | محل / دلیل | اثبات |
|---|--------|--------|------------|--------|
| 1 | ابزار مرورگر | **DONE** | `scripts/browser/*` | `browser-tool.md` |
| 2 | baseline ۱۵×۲ | **DONE** | `baseline/*.png` (۳۰)، `capture-log.json` | `capture-legacy-baseline.mjs` |
| 3 | visual-diff | **DONE** | `scripts/visual-diff.mjs` + `baseline-next/diff-report.json` | محاسبه درصد |
| 4 | JS قالب | **DONE** | `template-scripts.tsx` | مرورگر |
| 5 | Header وفادار | **DONE** | `faithful-header.tsx` | codegen + header markup |
| 6 | session هدر | **DONE** | `session-cookie` path `/`, `/api/auth/session` | — |
| 7 | Footer وفادار | **DONE** | `faithful-footer.tsx` | — |
| 8 | `/` JSX | **DONE** | `lib/site-public/generated/index/` | بدون fs/innerHTML |
| 9 | about JSX | **DONE** | `generated/about/` | — |
| 10 | team JSX | **DONE** | `generated/team/` | — |
| 11 | ai-marketing JSX | **DONE** | `generated/ai-marketing/` | — |
| 12 | chatbot/career/contact | **PARTIAL** | CMS sections؛ diff بالا | `visual-parity.md` |
| 13 | blog + slug | **PARTIAL** | codegen لیست + `[slug]` DB | — |
| 14 | project + slug | **PARTIAL** | codegen + `[slug]` | — |
| 15 | service `[slug]` shop | **FAIL** | route نشده | — |
| 16 | حقوقی | **PARTIAL** + **نیازمند تصمیم** | پیش‌نویس | — |
| 17 | URL/sitemap | **DONE** | `sitemap.ts`, redirects | verify |
| 18 | asset paths | **DONE** | codegen rewrite | — |
| 19 | حذف legacy | **DONE** | `page-source/`, `public/index.html`, `build-style-one-html` حذف؛ archive | grep |
| 20 | baseline verify | **DONE** | `rebaseline-verify.mjs`, OVERALL=OK | verify-pages |
| 21 | captcha سرور | **PARTIAL** | base64 `altcha.ts` | تست واحد؛ ثبت تماس مرورگر کامل نشد |
| 22 | فونت پنل/login | **PARTIAL** | `/site-font.css` در `panel/layout.tsx` | login هنوز `SitePublicShell` |
| 23 | Google Fonts | **DONE** | حذف از `public/assets/css/main.css` | — |
| 24 | proration تست | **FAIL** | — | — |
| 25 | captcha ورود N | **FAIL** | — | — |
| 26 | هدر موبایل | **PARTIAL** | markup؛ اثبات 390 جدا | diff-report |
| 27 | console/network | **FAIL** | جدول کامل نشد | — |
| 28 | /api/ready | **PARTIAL** | از دور قبل | — |
| 29 | OTP /login | **FAIL** | — | — |
| 30 | IT sms-outbox | **FAIL** | اسکریپت نیست | — |
| 31 | UI کمپین | **FAIL** | — | — |
| 32 | CSP enforce | **FAIL** | `next.config.mjs` خالی | — |
| 33 | e2e run-all | **FAIL** | — | — |
| 34 | a11y | **FAIL** | — | — |
| 35 | ویرایشگر پنل | **FAIL** | — | — |
| 36 | اشتراک جزئیات | **FAIL** | — | — |
| 37 | گردش تأیید | **نیازمند تصمیم** | — | — |
| 38 | نمودار KPI | **PARTIAL** | generate_series | — |
| 39 | perf-check | **FAIL** | — | — |
| 40 | preflight | **PARTIAL** | `scripts/preflight.mjs` | بدون DB در shell → FAIL اجرا |
| 41 | build TEMP | **FAIL** | — | `build-check.md` |
| 42–44 | دیپلوی/backup | **FAIL/PARTIAL** | — | — |
| 45 | حساب تست | **FAIL** | بدون `DATABASE_URL` | `create-test-accounts.mjs` آماده |
| 46 | npm audit | **DONE** | 0 | `audit.txt` |
| 47 | seed UAT | **PARTIAL** | `seed-test.mjs` | — |
| 48 | UAT | **PARTIAL** | `docs/qa/accounts.md` | — |
| 49 | اسکرین‌شات/ممیزی | **PARTIAL** | baseline 30 + next 30 | `screenshots.md` |
| 50 | گزارش نهایی | **DONE** | این فایل | — |

## visual-parity

بیشتر صفحه‌ها از آستانه ۲٪/۵٪ بالاترند (legacy سرور در برابر Next dev). جزئیات: `visual-parity.md`. تماس ۳۹۰ ≈ ۰٪.

## حذف legacy

آرشیو: `docs/reports/mission-30/archive/page-source/`, `archive/index.html`.

## کار PM

1. `DATABASE_URL` تست + `PORTRAIT_ALLOW_TEST_SEED=1` → `node --env-file=.env db/scripts/create-test-accounts.mjs`
2. `%TEMP%\portrait-build-check-30` build
3. بازبینی visual با همان viewport و crop ناحیه main