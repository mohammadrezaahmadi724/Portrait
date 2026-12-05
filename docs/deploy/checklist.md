# چک‌لیست دیپلوی (هاست‌agnostic)

- [ ] Node **24.22.3** و PostgreSQL
- [ ] env طبق [env.md](./env.md) (`DATABASE_URL`, `SESSION_SECRET`, …)
- [ ] بکاپ + [migrations.md](./migrations.md)
- [ ] `node db/scripts/create-admin.mjs`
- [ ] روشن‌کردن ماژول‌ها از `/panel/modules` (ابتدا auth_temp، سپس نیازها)
- [ ] کرون صف طبق [jobs.md](./jobs.md)
- [ ] `curl /api/health` → 200 `{ok:true}`؛ `curl /api/ready` → 503 یا 200 (جزئیات فقط با `CRON_SECRET`)
- [ ] patch امنیتی Next 16.5.x قبل از go-live (راهنما: `cpanel.md`)
- [ ] `node scripts/verify-pages.mjs` و smoke
- [ ] اسکرین‌شات‌های ممیزی (۱۲۸۰/۳۹۰)
- [ ] برنامهٔ بازگشت: بکاپ DB + نسخهٔ قبلی کد