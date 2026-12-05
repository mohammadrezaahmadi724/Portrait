# دیپلوی cPanel / LiteSpeed (Portrait)

## پیش‌نیاز

- Node **24.22.3** از «Setup Node.js App»
- PostgreSQL و Redis پلن هاست
- env از رابط cPanel (نه فایل `.env` در مخزن)

## Node application

1. Application root: مسیر آپلود خروجی build (بدون `node_modules` توسعه)
2. Application startup file: `node_modules/next/dist/bin/next` با args `start` یا wrapper `server.js` سفارشی که `next start` را صدا می‌زند (مستند Next: custom server / production start)
3. `NODE_ENV=production`, `SITE_URL=https://دامنه`, `TRUST_PROXY=true` (پشت LiteSpeed)

## Build

Build فقط در کپی جدا روی workstation (`docs/reports/mission-28/build-check.md`); خروجی `.next` + `public` + `package.json` lock را آپلود کنید.

## `.htaccess` (نمونه — بدون secret)

```apache
RewriteEngine On
RewriteRule ^(.*)$ http://127.0.0.1:PORT/$1 [P,L]
```

هدرهای امنیتی HTML قفل را ترجیحاً در LiteSpeed/cPanel یا `docs/deploy/security-headers.md` اعمال کنید.

## Cron

طبق `docs/deploy/jobs.md` — `curl` به `/panel/api/queue/process` با `CRON_SECRET`.

## الزام قبل از go-live

ارتقای Next به نسخهٔ امنیتی 16.5.x اعلام‌شده (~۲۰۲۶-۱۲-۱۵)؛ سپس `tsc`، `node --test`، verify-pages و build کپی جدا.