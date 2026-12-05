# deploy-readiness.md — مأموریت ۳۰

| مورد | وضعیت |
|------|--------|
| حذف کامل HTML خام | **FAIL** — `public/index.html` و `page-source/` هنوز برای بدنه استفاده می‌شوند |
| ظاهر وفادار هدر/فوتر | **PARTIAL** — از `site-header.js` / `site-footer.js` + rewrite URL |
| JS قالب | **PARTIAL** — `PortraitTemplateScripts` اضافه شد؛ اثبات کامل اسلایدر/hero در همهٔ صفحات نشده |
| `tsc` 0 | **DONE** — `tsc.txt` |
| تست‌ها | **DONE** — 57 pass (`tests.md`) |
| `npm audit` رسمی | **DONE** — 0 vulnerability |
| `verify-pages` PASS | **FAIL** |
| CSP enforce | **FAIL** |
| build `%TEMP%\portrait-build-check-30` | **FAIL** — اجرا نشده |
| patch Next 16.5.x pre go-live | **اجباری** (در این دور ارتقا نشد) |
| Kalameh / متن حقوقی | **نیازمند تصمیم** |

## مدیر پروژه روی هاست

1. Node 24.22.3، `npm ci`، `npm run build`، `next start`
2. env از `.env.example`؛ migrate توسط PM
3. cron با `CRON_SECRET`
4. ادمین: `create-admin.mjs` با env bootstrap (بدون ذخیرهٔ رمز در repo)
5. رمز حساب‌های تست محلی: فقط `.local/test-credentials.md` (مسیر در `summary.md`)