# html-lock-lift.md — مأموریت ۲۹

## وضعیت حذف نهایی (شاخه ۱۷)

**PARTIAL** — شرط «قبولی visual همهٔ صفحه‌ها» برقرار نیست؛ فایل‌های زیر هنوز در مخزن‌اند:

| فایل/پوشه | دلیل باقی‌ماندن |
|-----------|-----------------|
| `public/index.html` | `extractStyleOneMainHtml` برای `/` |
| `page-source/*.html` | `LegacyStyleOneMain` / `extractPageSourceMainHtml` |
| `lib/build-style-one-html.ts` (+ `.js`) | `scripts/compute-style-one-hashes.mjs` |
| `components/site-header.js`, `site-footer.js` | hash baseline قدیمی |
| `app/*.html/route.ts` | فقط 301/410 (درست)؛ تا حذف HTML خام نگه داشته شد |

## حذف شده در دور ۲۹

- `app/route.js` (قبلاً)
- `app/ai-chatbot.html/page.tsx`, `career.html/page.tsx`, `career-details.html/page.tsx`, `project-details.html/page.tsx` (تداخل با route.ts)

## خط پایه جدید

`scripts/data/hash-baseline.json` و `normalized-baseline.json` **به‌روز نشد** — `verify-pages` با `PORTRAIT_VERIFY_REPORT=docs/reports/mission-29` → FAIL.

## archive

انتقال `page-source` به `docs/reports/mission-29/archive/` انجام نشد.