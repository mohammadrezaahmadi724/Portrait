# visual-parity.md — مأموریت ۲۹

## شاخه ۲ — اسکرین‌شات پایه پیش از تغییر

**وضعیت: FAIL**

- پکیج `puppeteer` / `playwright` در `package.json` نیست؛ افزودن پکیج ممنوع است.
- اسکرین‌شات ۱۵ مسیر × ۱۲۸۰/۳۹۰ در `docs/reports/mission-29/baseline-shots/` **قبل از مهاجرت** گرفته نشد (مهاجرت `(site)` قبلاً شروع شده بود).

## مقایسه پس از مهاجرت (نمونه)

| مسیر | ۱۲۸۰ | ۳۹۰ | visual-diff خودکار | یادداشت |
|------|------|-----|-------------------|---------|
| `/` | نگرفته | نگرفته | — | هدر React ساده؛ مگامنو کامل index.html نیست |
| `/contact` | نگرفته | نگرفته | — | breadcrumb فارسی «خانه» (اصلاح دور ۲۸) |
| 404 | `screenshots/404-desktop-1280.png` | نگرفته | — | MCP browser |

## verify-pages

خروجی: `docs/reports/mission-29/verify-pages.txt` — `OVERALL=FAIL` (baseline قدیمی HTML / هش خام با خروجی Next جدید هم‌خوان نیست).