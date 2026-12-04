# ERP Design & UX Analysis (no business logic)

**مسیر:** `D:\had va bz1 bz2\bz49ERP\Enterprise Modular ERP & Executive BI`  
**تاریخ:** 2026-12-04 (تکمیلی)  
**محدودیت:** فقط استاندارد بصری و UX — **بدون** استخراج منطق ERP.

---

## 1. Design system — **واقعیت تأییدشده**

پکیج مرکزی: `packages/ui/src/`

### توکن‌ها و استایل

| فایل | نقش |
|------|------|
| `packages/ui/src/styles/globals.css` | پایه |
| `packages/ui/src/styles/marketing-tokens.css` | توکن مارکتینگ |
| `packages/ui/src/styles/platform-cloud.css` | پوسته platform cloud |
| `packages/ui/src/styles/tenant-cloud.css` | پوسته tenant cloud |
| `packages/ui/src/styles/tenant-admin.css` | ادمین tenant |
| `packages/ui/src/styles/theme-layers.css` | لایه‌های تم |

### Primitives

| کامپوننت | مسیر |
|----------|------|
| Button | `packages/ui/src/components/button.tsx` |
| Card | `packages/ui/src/primitives/card.tsx` |
| Input | `packages/ui/src/primitives/input.tsx` |
| Table | `packages/ui/src/primitives/table.tsx` |
| Badge | `packages/ui/src/primitives/badge.tsx` |
| Skeleton | `packages/ui/src/primitives/skeleton.tsx` |

### KPI / داشبورد — **واقعیت تأییدشده**

- `packages/ui/src/charts/kpi-card.tsx` — کارت آماری با badge، delta، tone
- `packages/ui/src/data-table/erp-data-table.tsx` — جدول داده
- `packages/ui/src/data-table/simple-data-table.tsx`

### Layout پنل — **واقعیت تأییدشده**

| الگو | مسیر |
|------|------|
| App shell | `packages/ui/src/layout/app-shell.tsx` |
| Admin sidebar | `packages/ui/src/layout/admin-sidebar.tsx` |
| Page header | `packages/ui/src/layout/page-header.tsx` |
| Platform cloud shell | `packages/ui/src/layout/platform-cloud-shell.tsx` |
| Tenant cloud shell | `packages/ui/src/layout/tenant-cloud-shell.tsx` |
| Rail navigation | `packages/ui/src/layout/platform-cloud-rail.tsx`, `tenant-cloud-rail.tsx` |

### مارکتینگ / لندینگ

| کامپوننت | مسیر |
|----------|------|
| Section, Container | `packages/ui/src/components/section.tsx`, `container.tsx` |
| Feature / Pricing / Step cards | `feature-card.tsx`, `pricing-card.tsx`, `step-card.tsx` |
| FAQ | `faq-item.tsx` |

### تاریخ شمسی — **واقعیت تأییدشده**

- `packages/ui/src/primitives/jalali-date-picker.tsx`
- `jalali-date-input.tsx`

---

## 2. نمونه صفحات داشبورد اپ — **واقعیت تأییدشده**

| صفحه | مسیر |
|------|------|
| Web dashboard | `apps/web/app/dashboard/page.tsx` |
| BI dashboard | `apps/web/app/bi/dashboard/page.tsx` |
| Admin dashboard | `apps/admin/app/dashboard/page.tsx` |
| Sakhtar admin widget | `apps/web/components/dashboard/sakhtar-admin-dashboard.tsx` |

**نیازمند بررسی:** محتوای JSX هر صفحه برای جزئیات چیدمان (فایل‌ها در این ممیزی کامل خوانده نشدند).

---

## 3. RTL — **استنباط فنی**

- اسکریپت repo: `test:e2e:smoke` → `e2e/smoke-rtl.spec.ts` در `package.json` ریشه ERP
- KPI card از `start-3` در Tailwind استفاده می‌کند — جهت‌نما سازگار با RTL (**واقعیت کد** در `kpi-card.tsx`)

---

## 4. کاربرد برای Portrait — **پیشنهاد معماری**

| نیاز Portrait | الهام ERP | توجه |
|---------------|-----------|------|
| پنل مدیریت آینده | `platform-cloud-shell`, `admin-sidebar`, `page-header` | نه کپی ۱:۱ — React/Next جدا از HTML Portrait |
| کارت آمار | `KPICard` | الگوی اطلاعاتی |
| جداول سفارش/درخواست | `erp-data-table` | |
| فرم‌ها | primitives `input`, `card` | |
| **صفحه اصلی Portrait** | — | **طبق مأموریت از ERP الگو گرفته نمی‌شود** |
| کارت محصول خدمت | Acount `ShopProductCard` اولویت بصری فروشگاه | ERP `feature-card` ثانویه |

---

## 5. توکن‌های بصری استخراج‌شده (تکمیلی)

### رنگ و شعاع — **واقعیت تأییدشده** (`packages/ui/src/styles/theme-layers.css`)

| توکن | مقدار نمونه |
|------|-------------|
| `--primary` | `221 83% 53%` (HSL) |
| `--background` / `--foreground` | `0 0% 100%` / `224 71% 4%` |
| `--destructive` | `0 84% 60%` |
| `--success` | `142 71% 45%` |
| `--warning` | `38 92% 50%` |
| `--radius` | `0.5rem` |
| `--border`, `--muted` | تعریف در `:root` و `.dark` |

### فاصله و سایه — **واقعیت** (`marketing-tokens.css`)

- `--section-py`: `clamp(3rem, 8vw, 7rem)`
- `--container-max`: `80rem`
- `--shadow-card`, `--shadow-elevated`, `--shadow-soft` (HSL با شفافیت)

### تایپوگرافی — **واقعیت تأییدشده**

- پنل وب: `apps/web/app/layout.tsx` — فونت **`Vazirmatn`** از `next/font/google`، متغیر `--font-vazirmatn`
- `html { direction: rtl; }` در `theme-layers.css`
- body: `font-sans`, `line-height: 1.6`

**اندازه/وزن از CSS کامپوننت (نه توکن سراسری یکپارچه):**

| منبع | مقادیر مشاهده‌شده |
|------|---------------------|
| `tenant-admin.css` | KPI title `1.5rem`; متن `0.8125rem`–`0.875rem`; برچسب کوچک `0.7rem` |
| `tenant-cloud.css` | KPI value `1.35rem`; منو `0.72rem`–`0.85rem` |
| `sakhtar-admin-dashboard.tsx` | `text-2xl font-bold` h1؛ `text-xs` زیرنویس |

**نیازمند بررسی:** scale تایپوگرافی Tailwind پیش‌فرض app؛ توکن اختصاصی `--text-*` در `theme-layers` تعریف **نشده** (جستجو — فقط رنگ‌ها و `--radius`).

### فاصله‌گذاری

| توکن / الگو | مقدار |
|-------------|--------|
| `marketing-tokens.css` `--section-py` | `clamp(3rem, 8vw, 7rem)` |
| `marketing-tokens.css` `--container-max` | `80rem` |
| `theme-layers.css` `--radius` | `0.5rem` |
| داشبورد نمونه | `space-y-5`, grid gap `gap-3` (`sakhtar-admin-dashboard.tsx`) |

**مقیاس فاصلهٔ پایه (مثلاً 4/8/16px system) به‌صورت توکن واحد در UI package تعریف نشده** — اتکا به Tailwind utility.

### کارت و جدول — **واقعیت**

- `packages/ui/src/primitives/card.tsx` — Card/Header/Content
- `packages/ui/src/data-table/erp-data-table.tsx`
- `packages/ui/src/charts/kpi-card.tsx` — badge، delta، tone

### چیدمان صفحات نمونه (بدون منطق کسب‌وکار)

| نوع | مسیر | عناصر چیدمان |
|-----|------|----------------|
| داشبورد | `apps/web/components/dashboard/sakhtar-admin-dashboard.tsx` | `dir="rtl"`, header سلام، **grid 4 KPI** (`tc-kpi-card`), لیست «نیازمند اقدام» |
| جزئیات | `apps/web/components/sales/SalesDocumentDetailScreen.tsx` | `Card`/`Badge`/`Button` از `@repo/ui`, لینک بازگشت، جدول خطوط سند — **نمونه UI** (دمو/API finance) |

### مارکتینگ ERP — **صریحاً الگوی Portrait نیست**

`section`, `feature-card`, `pricing-card`, `faq-item`, `browser-mockup` در `packages/ui/src/components/` — فقط برای سایت ERP؛ **صفحه اصلی Portrait از این‌ها الگو نمی‌گیرد** (مأموریت).

---

## 6. موارد عمداً خارج از scope

- `apps/api/*` handlers
- `packages/db-erp-*`
- seed دمو finance/CRM

---

**آخرین به‌روزرسانی:** 2026-12-04