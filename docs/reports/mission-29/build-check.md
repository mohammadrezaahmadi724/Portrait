# build-check.md — مأموریت ۲۹ (شاخه ۴۶)

## وضعیت: FAIL / اجرا نشده

- مسیر هدف: `%TEMP%\portrait-build-check-29`
- `npm run build` در ریشه پروژه **ممنوع** است؛ کپی جدا + `npm ci` + `next start` در این جلسه کامل اجرا نشد (زمان/حجم).
- `post-deploy-smoke.mjs` روی build تولید اجرا نشد.

## اقدام مدیر پروژه

1. کپی پروژه بدون `.env` واقعی به `%TEMP%\portrait-build-check-29`
2. env ساختگی طبق `.env.example`
3. `npm ci` و `npm run build`
4. `next start` و `PORTRAIT_VERIFY_REPORT=docs/reports/mission-29 node scripts/verify-pages.mjs`