# کش تماس — قبولی زنده

## روش

`node scripts/contact-cache-live.mjs` روی `next dev` + PostgreSQL.

مسیرهای ۹ صفحه: `/`, `/about.html`, `/team.html`, `/service.html`, `/service-details.html`, `/blog.html`, `/blog-details.html`, `/project.html`, `/contact.html`.

## اجرا (۱۴۰۴/۰۹/۱۵ — ادامهٔ مأموریت ۲۸)

همان خروجی OK روی `localhost:3000`؛ ۹/۹ `match: true`.

## اجرا (۱۴۰۴/۰۹/۱۴)

```json
{
  "base": "http://localhost:3000",
  "reference": { "mail": "info@Portraitads.ir", "phone": "(98) 912 083 5424" },
  "overall": "OK"
}
```

همهٔ ۹ مسیر `status: 200` و ایمیل/تلفن فوتر یکسان با reference.

## پس از ذخیرهٔ پنل

1. `/panel/settings` → تغییر ایمیل تماس → ذخیره  
2. بلافاصله `node scripts/contact-cache-live.mjs` → همهٔ ۹ مسیر باید مقدار جدید یکسان نشان دهند.

باطل‌سازی سراسری: `POST /api/cron/refresh-site-contact` با `Authorization: Bearer $CRON_SECRET` (همان الگوی queue).

## معماری

- `lib/site-settings/contact-cache.mjs` — `globalThis` + `Symbol.for`
- `lib/site-settings/sync-contact.ts` — ثبت refresh در همه bundleها
- `instrumentation.ts` — گرم‌کردن بوت