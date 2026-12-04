# Acount Store & Subscription Analysis (for Portrait)

**مسیر:** `D:\had va bz1 bz2\bz43acunt\acount`  
**تاریخ:** 2026-12-04 (تکمیلی)  
**توجه:** Portrait فروشگاه فیزیکی نیست — هر ردیف برچسب تناسب دارد.

---

## 1. معماری فروشگاه — واقعیت‌های کلیدی

### لایه‌ها — **واقعیت تأییدشده**

| لایه | مسیر نمونه |
|------|------------|
| Storefront | `src/app/(storefront)/` |
| Admin dashboard | `src/app/(dashboard)/` |
| API | `src/app/api/*` |
| دامنه shop | `src/lib/shop/*` |
| طرح داده | `prisma/schema.prisma` |

### محصول — **واقعیت تأییدشده** (`schema.prisma`)

- `Product`: قیمت، SKU، موجودی، `shopEnabled`, `shopSettings` (JSON)
- `Category`, `Attribute`, `ProductVariation`, `ProductImage`
- تمرکز مدل: **کالا با موجودی و barcode** — برای خدمات دیجیتال نیاز به تطبیق

### صفحه محصول / کارت — **واقعیت تأییدشده**

- کارت بصری: `src/components/shop/ShopProductCard.tsx`, `ShopProductCardCompact.tsx`
- صفحه: `src/app/(storefront)/product/[slug]/ShopProductPageClient.tsx`

---

## 2. اشتراک و قیمت (محور ۱۳)

### SubscriptionPlan — **واقعیت تأییدشده**

```
prisma/schema.prisma — model SubscriptionPlan
```

فیلدها: `name`, `price`, `durationDays`, `storeId`, لینک به `Customer.subscriptionPlanId`

### تنظیمات فروشگاه — **واقعیت تأییدشده** (`src/lib/shop/settings.ts`)

- `shopStorefrontOpen` / `shopClosedMessage` — باز و بسته بودن ویترین
- درگاه‌ها: zarinpal, wallet, cash_on_delivery, ...
- **نیازمند بررسی:** به‌روزرسانی قیمت دلاری، منبع نرخ ارز، زمان‌بندی ساعات — در `src/lib/shop` جستجو برای `dollar|USD|exchange` در محدوده ممیزی **نتیجه‌ای نداشت**

| قابلیت مأموریت | وضعیت شواهد | تناسب Portrait |
|----------------|-------------|----------------|
| طرح اشتراک | دارد | **متناسب** (با ساده‌سازی) |
| تمدید/ارتقا | **نیازمند بررسی** API/سرویس | **خواستهٔ قطعی** — منطق آماده یافت نشد؛ باید در Portrait طراحی شود (§۱۰ مورد ۴–۵) |
| محدودیت خرید به اشتراک | **نیازمند بررسی** | **خواستهٔ قطعی** — باید در Portrait طراحی شود (§۱۰ مورد ۶) |
| قیمت دلاری خودکار | **نیازمند بررسی** | **خواستهٔ قطعی** — باید در Portrait طراحی شود (§۱۰ مورد ۱۰–۱۱) |
| ساعات مجاز فروش | بخشی (`shopStorefrontOpen`) | **نیازمند بررسی** تعمیق |
| رفتار خطای قیمت | **نیازمند بررسی** | — |

---

## 3. خرید و سفارش (محور ۱۴)

### مدل‌ها — **واقعیت تأییدشده** (نمونه در schema)

- `ShopOrder`, `ShopOrderItem`, `ShopPayment`, `ShopAbandonedCart`
- `ShopUser` — حساب مشتری فروشگاه
- کیف پول: `ShopWalletTransaction`, `shop/wallet.ts`

### پرداخت — **واقعیت تأییدشده**

- `src/lib/shop/payments/zarinpal.ts`, `payments/index.ts`

### پیش‌فاکتور / فاکتور — **استنباط فنی**

- در Acount تمرکز بیشتر POS و shop است؛ **پیش‌فاکتور/فاکتور خدمات** شبیه SEO `requests/proformas` — **پیشنهاد:** ادغام منطق SEO برای فاکتور خدمت + checkout Acount برای پرداخت آنلاین (**پیشنهاد معماری**)

| قابلیت | تناسب Portrait |
|---------|----------------|
| سبد و checkout آنلاین | **متناسب** |
| Zarinpal و درگاه‌ها | **متناسب** |
| POS / صندوق | **نامتناسب** (مگر پذیرش حضوری) |
| موجودی انبار | **نامتناسب** برای خدمات خالص |
| مشتری + اشتراک | **متناسب** |

---

## 4. ربات‌ها و کانال‌ها (محور ۱۵) — تکمیلی

**جستجوی جامع — واقعیت تأییدشده (روش):**

- محدوده: کل مخزن به‌جز `node_modules`, `.next`, `dist`, `generated`
- پسوند: `ts, tsx, js, mjs, json, prisma, md, cjs`
- عبارت‌ها: `telegram`, `bale`, `ble.ir`, `rubika`, `eitaa`, `eita`, `telegraf`, `grammy`, `node-telegram`, `webhook`, `ربات`, `کانال`, `bot`
- **۱۶۸۵ فایل** اسکن شد؛ **۲ hit**: فقط `package-lock.json` و `.kilo/worktrees/.../package-lock.json` — رشتهٔ `bale` داخل hash npm (**false positive**)
- **نتیجه:** در کد/اسکریپت/Prisma اپلیکیشن، اتصال messenger یافت **نشد** — «وجود ندارد» ادعا **نمی‌شود**؛ خارج از این پنج مسیر بررسی نشده.

| قابلیت | یادداشت |
|--------|--------|
| ربات messenger (تلگرام/بله/کانال) | منطق آماده در مراجع یافت نشد → **خواستهٔ قطعی Portrait** §۱۰ |
| WooCommerce worker | `scripts/woocommerce-worker.ts` — **نامتناسب** مگر همگام‌سازی خارجی |

**SEO Bot API:** `docs/SEO_COMPARISON.md` §۹ — **متناسب** فقط برای اتوماسیون محتوا، نه کانال.

---

## 9. جدول ۱۲ قابلیت (مرجع Acount — ممیزی‌های قبلی)

| # | قابلیت | مشاهده در مرجع | خواستهٔ قطعی Portrait |
|---|--------|----------------|------------------------|
| 1 | تمدید اشتراک | **یافت نشد** (گردش خودکار) — `SubscriptionPlan` پایه (`schema.prisma`) | **باید طراحی شود** (مورد ۴ DECISION_LOG) |
| 2 | ارتقای پلن | **یافت نشد** | **باید طراحی شود** (مورد ۵) |
| 3 | محدودیت خرید به اشتراک | **یافت نشد** — `ShopProductSettings` (`types.ts`) | **باید طراحی شود** (مورد ۶) |
| 4 | دانلود رایگان بر اساس اشتراک | **یافت نشد** | **باید طراحی شود** (مورد ۷) |
| 5 | محصول دانلودی | **یافت نشد** | **باید طراحی شود** (مورد ۸) |
| 6 | امکانات اختصاصی خدمت/اشتراک | **پیاده برای کالای فیزیکی** — `ShopProductSettings`؛ امکانات اختصاصی **خدمت** در مرجع یافت نشد | **باید طراحی شود** (مورد ۹) |
| 7 | پیش‌فاکتور/فاکتور | **جزئی** در Acount (POS)؛ خدمات در **SEO** `proformas`/`invoices` | خارج از این جدول twelve-item |
| 8 | پنل مشتری | **پیاده** — `ShopAccountClient.tsx` | گسترش برای اشتراک/دانلود طبق خواسته‌ها |
| 9 | قیمت دلاری / نرخ مرجع | **یافت نشد** در `src/lib/shop` | **باید طراحی شود** (مورد ۱۰) |
| 10 | ساعات فروش | **جزئی** — `shopStorefrontOpen` (`settings.ts`) | **باید طراحی شود** (مورد ۱۱–۱۲) |
| 11 | خطای بررسی قیمت | **یافت نشد**؛ سیاست خطا طراحی نشده | **باید طراحی شود** (مورد ۱۳) |
| 12 | صفحه تک‌محصول | **پیاده** — `ShopProductPageClient.tsx` | مرجع ساختار، نه کپی طراحی |

## 10. خواسته‌های قطعی که در مراجع منطق آماده ندارند (باید در Portrait طراحی شوند)

**منبع:** تصمیم کاربر 2026-12-04 — `DECISION_LOG.md`. هر ردیف: مشاهدهٔ قبلی (بدون جستجوی مجدد) + الزام Portrait.

| # | خواسته | مشاهده در مراجع (خلاصه) |
|---|--------|-------------------------|
| 1 | ربات تلگرام/بله + دریافت سفارش از ربات | منطق messenger یافت نشد؛ SEO `api/bot/v1` = اتوماسیون CMS (`tokens.ts`)، نه messenger |
| 2 | به‌روزرسانی قیمت ربات‌های فروش | منطق آماده یافت نشد |
| 3 | ارسال محتوا به کانال‌های بله، تلگرام، روبیکا، ایتا | منطق آماده یافت نشد |
| 4 | تمدید اشتراک | فقط `SubscriptionPlan` پایه در Acount |
| 5 | ارتقای پلن | منطق آماده یافت نشد |
| 6 | محدودیت خرید به اشتراک مشخص | منطق آماده یافت نشد |
| 7 | دانلود رایگان برای سطح اشتراک مجاز | منطق آماده یافت نشد |
| 8 | محصول دانلودی | منطق آماده یافت نشد |
| 9 | امکانات اختصاصی خدمت/اشتراک (سهمیه، مدت، سطح، مصرف، …) | `ShopProductSettings` برای کالا؛ خدمت کامل یافت نشد |
| 10 | قیمت از منبع مرجع + به‌روزرسانی دلار/ریال | منطق آماده یافت نشد |
| 11 | بررسی قیمت قبل از باز/بسته فروشگاه | منطق آماده یافت نشد |
| 12 | زمان‌بندی و ساعات مجاز فروش | فقط `shopStorefrontOpen` boolean در Acount |
| 13 | عدم باز شدن فروشگاه در خطای بررسی قیمت | منطق آماده یافت نشد؛ **سیاست در این ممیزی طراحی نشده** |

### ساختار `ShopProductPageClient` (**واقعیت تأییدشده**)

- گالری: `ShopProductGallery` + sticky
- قیمت/خرید: `ShopProductBuyBox`, variations, amazing offer, SnappPay widget
- تب‌ها: `ShopProductTabs` (قابل مخفی با `hidePdpInfoTabs`)
- سبد: `useShopCartStore`
- **مقایسه توصیفی ERP (بدون کپی UI):** ERP از `Card`/`Badge`/@repo/ui و grid KPI — Acount الگوی marketplace (دیجی‌کالا‌مانند)؛ Portrait صفحه اصلی از ERP الگو **نمی‌گیرد**.

---

## 5. RBAC و کاربران

**واقعیت تأییدشده:** `src/lib/permissions.ts`, enum `UserRole` در Prisma.

نقش‌ها retail-oriented — برای Portrait احتمالاً نقش‌های ساده‌تر لازم است (**پیشنهاد معماری**).

---

## 6. امنیت (مشاهده بدون اصلاح)

**واقعیت تأییدشده** (نام فایل/کلید):

- `.env`, `.env.example` در ریشه
- `src/lib/encryption.ts`, `src/lib/security/rate-limit.ts`
- JWT در dependencies (`jsonwebtoken`)
- ذخیره توکن gateway در تنظیمات shop (JSON) — **ریسک:** باید در طراحی Portrait رمزنگاری/secret management بررسی شود

---

## 7. جدول تناسب خلاصه (محور ۱۷–۱۸)

| منبع Acount | استفاده در Portrait | برچسب |
|-------------|------------------------|--------|
| `ShopProductCard` | مرجع بصری کارت خدمت | واقعیت + پیشنهاد UX |
| `shop/settings` باز/بسته | الهام ویترین خدمات | متناسب |
| `SubscriptionPlan` | پلن اشتراک Portrait | متناسب با تطبیق مدل |
| Product stock/inventory | — | نامتناسب |
| POS / cashiers | — | نامتناسب |
| WooCommerce sync | — | نامتناسب مگر نیاز جدا |
| Physical courier | — | نامتناسب |

---

## 8. تناقض با SEO shop

هر دو SEO و Acount فروشگاه دارند — **پیشنهاد معماری:** یک سیستم Service Store در Portrait؛ منبع منطق checkout/payment از **Acount**؛ منبع محتوا/SEO از **SEO**؛ بدون سومین فروشگاه موازی.

---

**آخرین به‌روزرسانی:** 2026-12-04