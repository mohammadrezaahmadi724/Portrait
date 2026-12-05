# Mission 26 — summary

تست‌ها: **۲۷ → ۳۴** (خروجی کامل در `tests.md`). `tsc`: **۱۴ خطا** (۷ route قفل) در `tsc.txt`.

| # | شاخه | وضعیت | مرجع |
| --- | --- | --- | --- |
| 1 | تأیید صفحهٔ مهاجرت‌شده | PARTIAL | `scripts/verify-pages.mjs`, `scripts/data/normalized-baseline.json`, حذف `hashLockExempt` در `scripts/mission-24-hash-check.mjs:33` — visual-diff اسکرین‌شات نشد |
| 2 | تنظیمات CMS (0010) | PARTIAL | `db/schema/site-settings.ts`, `app/panel/(dash)/settings/page.tsx` — migrate واقعی ممنوع |
| 3 | فوتر + rebaseline | DONE | `components/site-footer.js`, `hash-baseline.json`, `footer-rebaseline.md` — verify-pages OK |
| 4 | ویرایشگر مگامنو | FAIL | جدول + `isValidSiteMenuHref`؛ `/panel/cms/menu` و `renderSiteHeaderHtml(menu)` پیاده نشد |
| 5 | اصلاح contact | PARTIAL | `app/contact.html/page.tsx`, `contact-public-ui.tsx` — breadcrumb/کارت؛ فرم جعلی حذف |
| 6 | مهاجرت ai-chatbot | FAIL | HTML زنده دست‌نخورده |
| 7 | career + career-details | FAIL | — |
| 8 | project-details | FAIL | — |
| 9 | ویرایشگر site-pages | FAIL | `/panel/cms/site-pages`، validator/sanitizer/revisions |
| 10 | ورود | PARTIAL | `validate-login-next.ts`, `login-rate-limit.ts`, API login — استایل عمومی فرم کامل نشد |
| 11 | proration / renew | PARTIAL | `fulfill-order.ts`, `upgrade-proration.ts`, `finalize-upgrade-payment.ts` — تست عددی prepaid کامل نشد |
| 12 | کمپین HMAC | FAIL | بدون enqueue |
| 13 | subscribe سوءاستفاده | FAIL | سقف سراسری اضافه نشد |
| 14 | sms.ir lease | FAIL | — |
| 15 | ops_dashboard | FAIL | manual_refund_queue UI |
| 16 | webhook / AI / FX | FAIL | — |
| 17 | یکپارچگی | PARTIAL | ماژول‌های `site_settings`/`site_menu` در definitions؛ `SitePublicShell` header ids گسترش یافت |
| 18 | تست‌های واقعی | PARTIAL | +۷ تست؛ handler واقعی template-activation هنوز regex |
| 19 | smoke | FAIL | curl جمع‌آوری نشد |
| 20 | اسکرین‌شات | FAIL | `screenshots.md` STOPPED |

## نیازمند تصمیم

ورود هدر «عضویت»، OTP پیامکی، captcha، bounce، clock skew وب‌هوک، کوپن، sitemap، بازگشت مازاد proration، downgrade، فرم تماس عمومی بدون ورود.