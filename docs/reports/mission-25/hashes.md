# Hashes — مأموریت ۲۵

منبع: `scripts/mission-24-hash-check.mjs` + `scripts/data/hash-baseline.json` (contact به‌روز شد).

## استثناء مهاجرت

| مسیر | قبل (SHA / بایت) | بعد (نمونه dev) | یادداشت |
| --- | --- | --- | --- |
| /contact.html | `940C4A00…` / 79834 | ~157637 بایت، SHA هر درخواست در `next dev` عوض می‌شود | صفحهٔ Next (`app/contact.html/page.tsx`)؛ `route.ts` حذف شد |
| /ai-chatbot.html | ثابت | — | مهاجرت نشده |
| /career.html | ثابت | — | مهاجرت نشده |
| /career-details.html | ثابت | — | مهاجرت نشده |
| /project-details.html | ثابت | — | مهاجرت نشده |

**توقف فنی خط پایهٔ contact:** در `next dev` خروجی HTML شامل chunkهای متغیر است؛ بدون `npm run build` (ممنوع) هش پایدار ثبت نمی‌شود. اندازهٔ پاسخ پایدار است (~157637).

## ۱۴ مسیر قفل

`/` و سایر مسیرهای غیراستثنا در آخرین اجرا با baseline قبلی مطابقت داشتند (`/` = `A7AA3F740A72DE8F5AE9931A11E418E9010DDB3145E87ADEF0890B41D2D40A8A` / 242751).