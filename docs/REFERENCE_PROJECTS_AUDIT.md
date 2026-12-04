# Reference Projects Audit

**تاریخ آخرین بررسی:** 2026-12-04  
**روش:** فقط خواندن فایل؛ بدون اجرای برنامه، مهاجرت DB، یا نصب بسته.

---

## A. نتیجه دسترسی (مرحله ۱)

| # | نام | مسیر درخواستی | نام واقعی پوشه | در دسترس | نمای سطح اول (خلاصه) |
|---|-----|----------------|----------------|----------|---------------------|
| 1 | Portrait | `D:\had va bz1 bz2\bz52Portrait\Portrait` | `Portrait` | بله | `assets/`, `*.html` (۱۹ صفحه در ریشه) |
| 2 | SEO | `C:\Users\mamal\Desktop\0336\Seo` | `Seo` | بله | `.next`, `src`, `public`, `docs`, `package.json`, `docker-compose.yml`, ... |
| 3 | SEO-partpaya | `D:\had va bz1 bz2\bz12partpayabanaarec\Seo-partpaya\Seo-partpaya` | `Seo-partpaya` | بله | مشابه SEO + `src-partpaya/` |
| 4 | Acount | `D:\had va bz1 bz2\bz43acunt\acount` | `acount` | بله | `src`, `prisma`, `package.json`, `public`, ... |
| 5 | ERP | `D:\had va bz1 bz2\bz49ERP\Enterprise Modular ERP & Executive BI` | همان | بله | `apps/`, `packages/`, `pnpm-workspace.yaml`, ... |

---

## B. Portrait

**مسیر:** `D:\had va bz1 bz2\bz52Portrait\Portrait`  
جزئیات محورهای ۱–۹: `PORTRAIT_PROJECT_CONTEXT.md`

---

## C. SEO (`C:\Users\mamal\Desktop\0336\Seo`)

### فناوری — **واقعیت تأییدشده** (`package.json`)

| مورد | نسخه / مقدار | منبع |
|------|----------------|------|
| نام بسته | `seo-platform` 0.1.0 | `package.json` |
| Framework | Next.js **15.2.9** | `package.json` dependencies |
| React | **19.2.1** | همان |
| DB ORM | Drizzle **0.31.0** + `pg` | همان |
| Auth | `next-auth` **5.0.0-beta.25** + `@auth/drizzle-adapter` | همان |
| UI | Tailwind **4**, Radix, TipTap, Framer Motion | همان |
| AI | `openai` و کلیدهای env چند provider | `package.json`, `.env.example` |

### ساختار اپ — **واقعیت تأییدشده**

- `src/app/` — App Router؛ مسیرهای `[locale]/...`, `admin/`, `api/`, `client/`
- `src/lib/db/schema/index.ts` — طرح Drizzle: **۸۴** نام جدول یکتا از `pgTable("name")` (تطبیق با `SEO_COMPARISON.md` §۱.۳). شمارش grep `pgTable(` = **۱۰۰** occurrence (شامل تعریف‌های چندخطی/تکراری در همان فایل؛ برای مقایسهٔ schema از **۸۴ نام** استفاده شود).
- `src/lib/db/migrations/` — SQL migrations متعدد (۰۰۰۰–۰۰۶۰+)
- `src/middleware.ts` — i18n، maintenance، Auth admin

### i18n / RTL — **واقعیت تأییدشده** (`src/lib/i18n/config.ts`)

- Localeها: `fa`, `en`, `ar`
- `fa` و `ar`: `dir: "rtl"`؛ `en`: `ltr`
- default: `fa`

### احراز هویت — **واقعیت تأییدشده** (`src/auth.config.ts`)

- JWT session، ۳۰ روز
- `/admin`: نقش `ADMIN` یا `EDITOR`
- کلیدهای env: `AUTH_SECRET`, `NEXTAUTH_SECRET` (نام فقط — در `.env.example`)

### نقش‌ها — **واقعیت تأییدشده** (`src/lib/db/schema/index.ts`)

- فیلد `users.role` با پیش‌فرض `VIEWER`؛ مقادیر مستندشده: `ADMIN`, `EDITOR`, `VIEWER`
- 2FA: `twoFactorMethod`, `twoFactorSecret`

### ماژول‌های پنل — **واقعیت تأییدشده** (`src/lib/admin/sidebar-config.ts`)

بخش‌های اصلی: درخواست‌ها، **راه‌اندازان** (ممنوع برای انتقال به Portrait)، محتوا، سئو، تحلیل، هوش مصنوعی، تنظیمات.

### API — **واقعیت تأییدشده** (نمونه مسیرها)

`src/app/api/admin/*`, `src/app/api/ai/*`, `src/app/api/seo/*`, `src/app/api/shop/*`, `src/app/api/bot/v1/*`, ...

### امنیت / اسرار — **واقعیت تأییدشده**

- `.env`, `.env.example` موجود؛ شامل نام کلیدهای حساس بدون نیاز به نمایش مقدار در گزارش
- فایل‌های نمونه: `DATABASE_URL`, `OPENAI_API_KEY`, `AVALAI_API_KEY`, ...

### Git — **واقعیت تأییدشده**

- مخزن git: بله
- `git status --short`: **۳۰۲۴** ورودی تغییر/untracked **قبل از این ممیزی** — این ممیزی فایلی در SEO تغییر نداده است

### بررسی‌نشده

- اجرای تست‌ها؛ اتصال واقعی به DB
- همهٔ ۲۳۷+ مسیر admin/API به تفکیک کیفیت کد

---

## D. SEO-partpaya

**مسیر:** `D:\had va bz1 bz2\bz12partpayabanaarec\Seo-partpaya\Seo-partpaya`

### فناوری — **واقعیت تأییدشده**

- همان نام بسته `seo-platform` در `package.json`
- Next 15.2.9؛ React **19.0.0** (تفاوت جزئی با SEO اصلی)
- وابستگی اضافه: `gsap`, `@gsap/react` در `package.json` نسبت به SEO دسکتاپ (در SEO اصلی grep package — gsap نیست)

### `src-partpaya/` — **واقعیت تأییدشده** (`src-partpaya/README.md`)

> نسخه قدیمی؛ در بیلد استفاده نمی‌شود (`tsconfig` exclude).

### Git

- `git status --short`: **۳۳۶** ورودی — پیش‌موجود؛ بدون تغییر در این ممیزی

مقایسه با SEO: `docs/SEO_COMPARISON.md`

---

## E. Acount (`D:\had va bz1 bz2\bz43acunt\acount`)

### فناوری — **واقعیت تأییدشده** (`package.json`)

| مورد | مقدار |
|------|--------|
| نام | `store-pos` 0.1.0 |
| Next.js | **^16.2.11** |
| React | 19.2.8 |
| ORM | Prisma **7.9.0** (PostgreSQL در schema) |
| Auth | next-auth **4.24.15** |
| Queue | bullmq, ioredis |
| PWA | next-pwa |

### ساختار — **واقعیت تأییدشده**

- `src/app/(storefront)/` — فروشگاه عمومی
- `src/app/(dashboard)/` — پنل مدیریت
- `src/lib/shop/*` — تنظیمات و منطق فروشگاه آنلاین
- `prisma/schema.prisma` — مدل‌های گسترده (فروشگاه فیزیکی + آنلاین + POS)

### RBAC — **واقعیت تأییدشده** (`src/lib/permissions.ts`, `schema.prisma`)

- enum `UserRole`: `SUPER_ADMIN`, `STORE_MANAGER`, `ONLINE_SHOP_MANAGER`, `CASHIER`, `WAREHOUSE`, `ACCOUNTANT`
- نگاشت ماژول به نقش در `ROLE_PERMISSIONS`

### اشتراک — **واقعیت تأییدشده** (`schema.prisma`)

- مدل `SubscriptionPlan` و ارتباط با `Customer`

### Git

- مخزن: بله؛ `git status --short`: **۰** (تمیز در زمان ممیزی)

### ربات/کانال (ارجاع ممیزی دوم)

**واقعیت تأییدشده (جستجوی ۱۶۸۵ فایل Acount، بدون جستجوی مجدد در ممیزی سوم):** منطق آماده messenger یافت نشد.  
**تصمیم کاربر (2026-12-04):** این قابلیت‌ها **خواستهٔ قطعی Portrait** هستند و باید طراحی شوند — `DECISION_LOG.md` و `ACOUNT_STORE_ANALYSIS.md` §۱۰.

---

## F. ERP

**مسیر:** `D:\had va bz1 bz2\bz49ERP\Enterprise Modular ERP & Executive BI`

### فناوری — **واقعیت تأییدشده** (`package.json`)

- Monorepo: `pnpm` workspace، Turbo **2.3.3**
- نسخه پلتفرم: `6.1.0-wave10-completion`
- اپ‌ها: `apps/api`, `apps/web`, `apps/admin`, `apps/marketing`, `apps/worker`, ...
- پکیج UI: `packages/ui`

### استفاده در این ممیزی

فقط استاندارد بصری/UX — `docs/ERP_DESIGN_ANALYSIS.md`  
**منطق کسب‌وکار ERP استخراج نشده است.**

### Git

- `git status --short`: **۰**

---

## G. فهرست محورهای ۱–۲۰ (خلاصه وضعیت)

| محور | موضوع | وضعیت | دلیل اگر ناقص |
|------|--------|--------|----------------|
| 1–9 | Portrait | انجام‌شده با شواهد | صفحات HTML جز `index` عمیق خوانده نشد |
| 10–11 | خانواده SEO | انجام‌شده | `docs/SEO_COMPARISON.md` |
| 12–15 | Acount | ناقص جزئی | ربات/کانال — بدون شاهد کد |
| 16 | ERP UX | انجام‌شده | نمونه فایل در ERP doc |
| 17–18 | جمع‌بندی | انجام‌شده | در ARCHITECTURE + گزارش نهایی |
| 19–20 | معماری/نقشه | پیشنهاد | `PORTRAIT_ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md` |

---

## H. تکمیلی 2026-12-04

- **SEO bot:** `src/app/api/bot/v1/*` — ۴۰ route؛ Bearer + SHA256 — `SEO_COMPARISON.md` §۹
- **partpaya bot:** پوشه `api/bot` **وجود ندارد**
- **git status (خواندنی، نه اثبات دست‌نخوردگی):** SEO **3024**؛ partpaya **336**؛ acount **0**؛ ERP **0** — همانند ممیزی اول
- **تاریخ مستندات:** اصلاح از 2025 به **2026-12-04** (تاریخ سیستم)

**پایان سند**