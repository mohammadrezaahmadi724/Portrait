# کش تماس — قبولی زنده (PARTIAL)

## تغییرات پیاده‌سازی شده

- state روی `globalThis` با `Symbol.for("portrait.siteContactCache.v1")` در `lib/site-settings/contact-cache.mjs`
- ثبت `registerSiteContactRefresh` در `lib/site-settings/sync-contact.ts` (import توسط `app/route.js`, `lib/build-style-one-html.ts`, chrome)
- گرم‌کردن بوت: `instrumentation.ts` → `warm-contact.ts`
- باطل‌سازی پس از ذخیره: `load-contact.ts:afterSiteSettingsSaved`

## curl قبل/بعد (ثبت نشده)

برای DONE زنده باید پس از ذخیره از `/panel/settings`، خروجی HTML شامل ایمیل/تلفن جدید در `/`، `/team.html` و `/about.html` در **اولین** درخواست بعد از ذخیره باشد.

دستور پیشنهادی (با `next dev` و ماژول `site_settings` روشن):

```text
PORTRAIT_VERIFY_REPORT=docs/reports/mission-28 node scripts/verify-pages.mjs
```

گزارش هش خام نباید تغییر کند (فقط فوتر از DB وقتی contact پاس داده شود — همان قرارداد مأموریت ۲۶/۲۷).