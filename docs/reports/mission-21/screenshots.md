# screenshots.md — مأموریت ۲۱

**STOPPED**

| مورد | دلیل فنی |
|------|-----------|
| اسکرین‌شات ۱۲۸۰/۳۹۰ `/portrait-shop` | ماژول `store` پیش‌فرض خاموش → `notFound()`؛ بدون SESSION+DB صفحهٔ زنده نیست |
| قبل/بعد کلیک منوی موبایل ۳۹۰ | اسکرین‌شات خودکار در این اجرا گرفته نشد؛ اسکریپت منو به `.xb-header-menu.active` اصلاح شد (`lib/portrait-chrome/mobile-nav-script.tsx`) — تأیید بصری باقی مانده |
| Network ≥400 و console | بدون محیط مرورگر گزارش‌شده در pipeline جمع‌آوری؛ `next dev` روی localhost:3000 برای smoke کافی بود |