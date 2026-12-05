# Hashes مأموریت ۲۸

## HTML خام (قفل)

`scripts/data/hash-baseline.json` — چهار مسیر مهاجرت‌شده حذف شدند: `ai-chatbot`, `career`, `career-details`, `project-details`.

## Next normalized

`scripts/data/normalized-baseline.json` — `/contact.html` + ۴ صفحه مهاجرت.

`PORTRAIT_VERIFY_REPORT=docs/reports/mission-28 node scripts/verify-pages.mjs` → **OVERALL=OK** (dev).

## CRLF

`node scripts/verify-pages.mjs --crlf` با `PORTRAIT_VERIFY_REPORT=...` برای هم‌ترازی Linux/CI.