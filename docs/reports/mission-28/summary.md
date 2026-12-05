# مأموریت ۲۸ — خلاصه ۵۰ شاخه

پایه: `198a70a`. **node --test: 51 pass, 0 fail** (`tests-run.txt`). **tsc: ۱۴ خطا در ۷ `app/*.html/route.ts` قفل** + خطوط npm warn در `tsc.txt` (contact `page.tsx` اصلاح شد). **verify-pages: OK**. **کش تماس زنده: ۹/۹** (`contact-cache-live.md`).

| # | عنوان | وضعیت | شواهد |
|---|--------|--------|--------|
| 1 | کش تماس globalThis | DONE | `contact-cache.mjs:4`, `sync-contact.ts`, `contact-cache-live.md` |
| 2 | proration تمدید زودهنگام | DONE | `build-proration-segments.ts`, `proration-early-renew.test.mjs` |
| 3 | قفل سراسری ورود | DONE | `login-rate-limit-policy.ts`, `login-rate-limit.ts` |
| 4 | health / ready | DONE | `app/api/health/route.ts`, `app/api/ready/route.ts` |
| 5 | کیفیت تست‌ها | DONE | `fulfill-renew-order.test.mjs`, `template-activation-verify.test.mjs`, 51 تست |
| 6 | /contact.html UI | DONE | `contact-public-ui.tsx`, `contact.html/page.tsx` |
| 7 | تنظیمات پنل | DONE | `app/panel/(dash)/settings/` |
| 8 | env + لاگ | DONE | `validate-env.ts`, `log-audit.md`, `safeErrorForStorage` در queue/sms/email |
| 9 | سندها + verify-pages | DONE | `check-doc-paths.mjs`, `verify-pages.mjs`, `docs/deploy/jobs.md` |
| 10 | ابزار مهاجرت | DONE | `section-structure.mjs`, `visual-diff.mjs` |
| 11 | ai-chatbot | DONE | `app/ai-chatbot.html/page.tsx`, `archive/ai-chatbot.html` |
| 12 | career | DONE | `app/career.html/page.tsx` |
| 13 | career-details | DONE | `app/career-details.html/page.tsx` |
| 14 | project-details | DONE | `app/project-details.html/page.tsx` |
| 15 | sitemap / robots / 404 | DONE | `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx` |
| 16 | ویرایشگر CMS site-pages | PARTIAL | `app/panel/(dash)/cms/site-pages/` — validator سخت‌گیر کامل نیست |
| 17 | مگامنو + کش | PARTIAL | `cms/menu/page.tsx` — کش منو مانند تماس کامل نشده |
| 18 | ورود یکپارچه | نیازمند تصمیم | `/login` موجود؛ OTP در ورود + دکمه هدر HTML |
| 19 | رجیستری فونت | DONE | `lib/site-font/registry.ts` |
| 20 | فونت پنل | DONE | `settings/font/page.tsx` |
| 21 | فونت کل سایت | DONE | `app/site-font.css/route.ts`, `@import` در CSS |
| 22 | font-coverage | PARTIAL | `font-coverage.mjs` فایل‌های woff2؛ بدون audit گلیف |
| 23 | OTP موتور + پنل | DONE | `lib/auth/otp/engine.ts`, `settings/otp` |
| 24 | OTP جریان ورود | PARTIAL | موتور آماده؛ `/login` هنوز OTP را صدا نمی‌زند |
| 25 | captcha ALTCHA | DONE | `altcha@3.8.0`, `lib/captcha/altcha.ts`, فرم تماس |
| 26 | فرم تماس عمومی | DONE | `contact-form/submit.ts`, `contact_messages` |
| 27 | پیام‌های تماس پنل | DONE | `contact-messages/page.tsx` |
| 28 | CSP / هدرها | PARTIAL | `csp-policy.ts`, `/api/csp-report` — HTML استاتیک قفل |
| 29 | کمپین HMAC + RFC8058 | PARTIAL | `list-unsubscribe-headers.ts`؛ enqueue کمپین ناقص |
| 30 | سقف subscribe | PARTIAL | per-IP هست؛ سقف سراسری نیازمند تصمیم |
| 31 | lease SMS | PARTIAL | `sms-process-outbox.ts`؛ lease ایمیل در `process-outbox.ts` |
| 32 | ops + بازپرداخت | PARTIAL | `ops/page.tsx`؛ UI صف refund ناقص |
| 33 | مدیریت اشتراک ادمین | FAIL | UI اختصاصی نشده |
| 34 | audit + rate limits | PARTIAL | `rate-limits.md`؛ پوشش audit کامل نیست |
| 35 | traceability | PARTIAL | `traceability.md` |
| 36 | پروژه CRUD | PARTIAL | جزئیات مهاجرت‌شده؛ پنل CRUD ناقص |
| 37 | گردش تأیید محتوا | FAIL | کانال/AI UI نشده |
| 38 | ERP نمودار | FAIL | نمودار SVG اضافه نشده |
| 39 | FX / ساعات فروش | PARTIAL | جداول موجود؛ UI ناقص |
| 40 | تلگرام e2e | PARTIAL | `process-update.ts`؛ سناریو e2e نشده |
| 41 | cpanel + مراجع | DONE | `docs/deploy/cpanel.md` |
| 42 | cron jobs | DONE | `jobs.md`, `run-jobs-once.mjs` |
| 43 | build کپی جدا | PARTIAL | `build-check.md` — اجرا نشد |
| 44 | DB تست seed | PARTIAL | `seed-test.mjs` فقط guard |
| 45 | e2e ورود/OTP/تماس | FAIL | اسکریپت خودکار نشده |
| 46 | e2e فروشگاه | FAIL | — |
| 47 | e2e CMS/فونت | PARTIAL | `test-plan.md` دستی |
| 48 | a11y + backup | FAIL | `a11y-rtl.md`, `backup-restore-test.md` |
| 49 | طرح تست PM | DONE | `docs/qa/test-plan.md` |
| 50 | smoke + گزارش | PARTIAL | `smoke-http.mjs`؛ `screenshots.md` STOPPED |

## شمارش

| وضعیت | تعداد |
|--------|------:|
| DONE | ۲۴ |
| PARTIAL | ۱۸ |
| FAIL | ۷ |
| نیازمند تصمیم | ۱ (شاخه ۱۸) |

## نیازمند تصمیم (محصول)

ورود در هدر استاتیک، مجوز فونت Kalameh تجاری، bounce ایمیل، downgrade proration، وب‌هوک شریک، marketplace adapters، SMTP live، سقف subscribe سراسری.

## گزارش‌های جانبی

`contact-cache-live.md`, `migration-0011.sql.md`, `hashes.md`, `pages-inventory.md`, `package-exception.md`, `normalized-baseline.md`, `otp.md`, `captcha.md`, `docs-quotes.md`, `functions.md`, `visual-diff.md`