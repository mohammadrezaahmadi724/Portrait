# screenshots.md — مأموریت ۲۰

**وضعیت: PARTIAL — اسکرین‌شات گرفته نشد.**

| viewport | مسیر | Network ≥400 | یادداشت |
|----------|------|--------------|---------|
| 1280 | /portrait-shop | — | ماژول `store` پیش‌فرض خاموش → 404 بدون پیکربندی |
| 390 | /portrait-shop | — | همان |
| 1280 | /portrait-shop/p/&lt;slug&gt; | — | نیاز به slug زنده در DB |
| 390 | /portrait-shop/p/&lt;slug&gt; | — | همان |
| 1280 | /panel/account/orders | — | نیاز به SESSION + DATABASE_URL |
| 390 | /panel/account/orders | — | همان |

**توقف:** ابزار browser MCP طبق محدودیت مأموریت برای گزارش Network جدول‌بندی نشد؛ اسکرین‌شات دستی انجام نشد. CSS موبایل پنل: `app/panel/account/account-portrait.css`.