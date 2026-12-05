# مأموریت ۲۸ — خلاصه ۵۰ شاخه

پایه: `198a70a`. **node --test: 54 pass** (`tests-run.txt`). **tsc: 14 خطا** در ۷ route قفل (`tsc.txt`). **verify-pages: OK**. **کش تماس ۹/۹**. **a11y-rtl script: OK** (مسیرهای نمونه). **e2e/login.mjs: PASS** (روی dev).

| # | عنوان | وضعیت | شواهد |
|---|--------|--------|--------|
| 1 | کش تماس globalThis | DONE | `contact-cache.mjs`, `contact-cache-live.md` |
| 2 | proration تمدید زودهنگام | DONE | `build-proration-segments.ts`, `proration-early-renew.test.mjs` |
| 3 | قفل سراسری ورود | DONE | `login-rate-limit-policy.ts` |
| 4 | health / ready | DONE | `app/api/health`, `app/api/ready` |
| 5 | کیفیت تست‌ها | DONE | `verify-core.ts` + `verify-from-rows` تست، renew fulfill، 54 تست |
| 6 | /contact.html UI | DONE | `contact-public-ui.tsx` |
| 7 | تنظیمات پنل | DONE | `settings/actions.ts`, `nav.ts` |
| 8 | env + لاگ | DONE | `validate-env.ts`, `safeErrorForStorage`, `log-audit.md` |
| 9 | سندها + verify-pages | DONE | `check-doc-paths.mjs`, `verify-pages.mjs` |
| 10 | ابزار مهاجرت | DONE | `visual-diff.mjs`, `section-structure.mjs` |
| 11 | ai-chatbot | DONE | `app/ai-chatbot.html/page.tsx` |
| 12 | career | DONE | `app/career.html/page.tsx` |
| 13 | career-details | DONE | `app/career-details.html/page.tsx` |
| 14 | project-details | DONE | `app/project-details.html/page.tsx` |
| 15 | sitemap / robots / 404 | DONE | `app/sitemap.ts`, `robots.ts`, `not-found.tsx` |
| 16 | ویرایشگر CMS site-pages | PARTIAL | `cms/site-pages` + `validate-section.ts`؛ CRUD کامل ناقص |
| 17 | مگامنو + کش | PARTIAL | `cms/menu`؛ پارامتر `menu` در `site-header.js` (قفل) نشده |
| 18 | ورود یکپارچه | نیازمند تصمیم | `/login` + لینک Next؛ OTP و دکمه هدر HTML |
| 19 | رجیستری فونت | DONE | `lib/site-font/registry.ts` |
| 20 | فونت پنل | DONE | `settings/font/page.tsx` |
| 21 | فونت کل سایت | DONE | `site-font.css/route.ts` |
| 22 | font-coverage | PARTIAL | `font-coverage.mjs` static woff2؛ بدون Playwright |
| 23 | OTP موتور + پنل | DONE | `lib/auth/otp/engine.ts` |
| 24 | OTP جریان ورود | PARTIAL | موتور آماده؛ `/login` OTP ندارد |
| 25 | captcha ALTCHA | DONE | `altcha@3.8.0`, فرم تماس |
| 26 | فرم تماس عمومی | DONE | `contact-form/submit.ts` |
| 27 | پیام‌های تماس پنل | DONE | `contact-messages/` |
| 28 | CSP / هدرها | PARTIAL | `csp-policy.ts`, `/api/csp-report` |
| 29 | کمپین HMAC + RFC8058 | PARTIAL | `enqueue-marketing-campaign.ts`, `campaign-guards.ts`؛ UI enqueue ندارد |
| 30 | سقف subscribe | PARTIAL | `subscribe/route.ts` سقف سراسری confirm |
| 31 | lease SMS | DONE | `sms-process-outbox.ts` SKIP LOCKED + lease |
| 32 | ops + بازپرداخت | PARTIAL | `ops/page.tsx`؛ `refunds/page.tsx` UI |
| 33 | مدیریت اشتراک ادمین | PARTIAL | `subscriptions/page.tsx` فهرست |
| 34 | audit + rate limits | PARTIAL | `audit/page.tsx`؛ `rate-limits.md` |
| 35 | traceability | PARTIAL | `traceability.md` |
| 36 | پروژه CRUD | PARTIAL | `cms/projects/page.tsx` فهرست؛ فرم افزودن ناقص |
| 37 | گردش تأیید محتوا | FAIL | UI کانال/AI |
| 38 | ERP نمودار | PARTIAL | `SvgBarChart` در `panel/page.tsx` |
| 39 | FX / ساعات فروش | PARTIAL | schema موجود؛ UI ناقص |
| 40 | تلگرام e2e | PARTIAL | کد موجود؛ سناریو خودکار کامل نشده |
| 41 | cpanel + مراجع | DONE | `docs/deploy/cpanel.md` |
| 42 | cron jobs | DONE | `jobs.md`, `run-jobs-once.mjs` |
| 43 | build کپی جدا | FAIL | `build-check.md` — اجرا نشد (حجم/زمان) |
| 44 | DB تست seed | PARTIAL | `seed-test.mjs` با insert برچسب‌دار |
| 45 | e2e ورود/OTP/تماس | PARTIAL | `scripts/e2e/login.mjs` PASS؛ OTP/تماس ناقص |
| 46 | e2e فروشگاه | FAIL | — |
| 47 | e2e CMS/فونت | PARTIAL | `test-plan.md` |
| 48 | a11y + backup | PARTIAL | `a11y-rtl-check.mjs` OK؛ backup FAIL |
| 49 | طرح تست PM | DONE | `docs/qa/test-plan.md` |
| 50 | smoke + گزارش | PARTIAL | smoke بله؛ screenshots STOPPED |

## شمارش

| وضعیت | تعداد |
|--------|------:|
| DONE | 26 |
| PARTIAL | 20 |
| FAIL | 3 |
| نیازمند تصمیم | 1 |

## نیازمند تصمیم

ورود در هدر HTML، مجوز Kalameh، bounce، downgrade proration، marketplace، SMTP live.