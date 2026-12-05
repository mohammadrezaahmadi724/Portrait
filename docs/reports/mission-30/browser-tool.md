# browser-tool.md — مأموریت ۳۰

## تصمیم

**بدون پکیج npm** — Chrome نصب‌شده با `--headless=new --screenshot=…` و CDP اختیاری (`WebSocket` + `fetch` در Node 24).

`playwright-core` استفاده نشد (راه Chrome موفق بود).

## مسیر مرورگر

```
C:\Program Files\Google\Chrome\Application\chrome.exe
```

کشف: `scripts/browser/find-browser.mjs` (ProgramFiles، LocalAppData، `reg query` App Paths).

## API

| دستور | نقش |
|--------|-----|
| `node scripts/browser/find-browser.mjs` | چاپ مسیر exe |
| `node scripts/browser/cli.mjs screenshot --url=… --out=… --width=1280` | اسکرین‌شات |
| `node scripts/browser/cli.mjs eval --url=… --expr="…"` | CDP evaluate (در صورت نیاز) |
| `node scripts/browser/legacy-baseline-server.mjs` | سرور baseline HTML قدیم (پورت 4173) |

ماژول‌ها: `scripts/browser/find-browser.mjs`, `cdp.mjs`, `cli.mjs`.

## اثبات

- `docs/reports/mission-30/screenshots/home-1280.png` (753997 bytes)
- `docs/reports/mission-30/screenshots/contact-1280.png` (76991 bytes)