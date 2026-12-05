# screenshots.md — مأموریت ۲۹

## محیط

- سرور: `next dev` روی `http://localhost:3000` (بدون kill PID)
- ابزار: MCP `cursor-ide-browser` (بدون puppeteer در `node_modules`)

## ثبت‌شده

| مسیر | عرض | فایل | Network ≥400 | Console |
|------|-----|------|--------------|---------|
| `/does-not-exist-m29` (404) | ~1280 | `docs/reports/mission-29/screenshots/404-desktop-1280.png` | بازرسی نشد | فقط دکمه dev Next |
| `/` | — | نگرفته | — | — |
| `/contact` | — | نگرفته | — | فرم تماس وقتی `contact_form` خاموش است دیده نمی‌شود (`ContactLoginPrompt`) |
| `/login`، پنل، Kalameh | — | **STOPPED** | — | مجموعه ۴۸ کامل نشده |

## اثبات فونت (نمونه CDP)

`Runtime.evaluate` روی `/`: `body/h1/button` → `"Yekan Bakh FaNum VF", sans-serif`; `lang=fa`, `dir=rtl`.

Kalameh روی همهٔ مسیرها در این دور اثبات نشد.