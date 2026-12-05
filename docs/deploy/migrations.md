# اجرای مایگریشن PostgreSQL

1. بکاپ: طبق `docs/ops/BACKUP_POSTGRES.md`.
2. ترتیب فایل‌ها: `db/migrations/meta/_journal.json` از `0000_opposite_lifeguard` تا `0010_amazing_malcolm_colcord` (۰۰۱۱ هنوز تولید نشده).
3. اجرا: `npm run db:migrate` (`drizzle-kit migrate`) روی سرور هدف — **در این مأموریت اجرا نشد**.
4. پس از migrate: `node scripts/verify-pages.mjs` و `GET /api/health`.
5. ادمین اول: `node db/scripts/create-admin.mjs` با `PORTRAIT_BOOTSTRAP_ADMIN_EMAIL` / `PASSWORD` در env موقت.
6. بازگشت: restore بکاپ + هم‌نسخه‌سازی کد با اسکیمای بکاپ.