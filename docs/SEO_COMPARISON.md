# SEO Family Comparison — SEO vs SEO-partpaya

**تاریخ:** 2026-12-04 (تکمیلی)  
**مسیرها:**

- SEO: `C:\Users\mamal\Desktop\0336\Seo`
- SEO-partpaya: `D:\had va bz1 bz2\bz12partpayabanaarec\Seo-partpaya\Seo-partpaya`

---

## 1. اندازه‌گیری شباهت — روش‌های جدا (نه رد/تأیید ادعای ~۹۰٪)

**برچسب: واقعیت تأییدشده** — عدد hash **فقط** میزان یکسانی **بایت فایل** را می‌سنجد؛ شباهت **ساختار منطقی** (schema، API، سایدبار) شاخص جداست. ادعای ~۹۰٪ در ممیزی اول **اندازه‌گیری نشده** بود.

### 1.1 فهرست مسیر نسبی `src/` (PowerShell)

| معیار | SEO | partpaya | روش |
|--------|-----|----------|------|
| تعداد فایل | **1176** | **1287** | `Get-ChildItem -Recurse -File` |
| مسیر نسبی مشترک (نام یکسان) | **919** | **919** | `$f1` ∩ `$f2` با `-in` |
| فقط در SEO | **257** | — | |
| فقط در partpaya | **368** | — | |

### 1.2 ناسازگاری ۹۱۹ و ۸۵۳ — **واقعیت تأییدشده**

| روش | تعداد | توضیح |
|------|--------|--------|
| تقاطع نام مسیر | **919** | همان رشتهٔ مسیر در هر دو درخت |
| هم‌نام + هر دو روی دیسک (`Test-Path`) | **853** | **۶۶ مسیر** در تقاطع نام، با `Join-Path` + `Test-Path` بدون `-LiteralPath` به‌خاطر کاراکتر `[` در مسیر Next (مثال: `app\admin\pages\[id]\editor\page.tsx`) **اشتباه wildcard** و `False` گزارش شد |
| هم‌نام + هر دو روی دیسک (`Test-Path -LiteralPath`) | **919** | همهٔ ۹۱۹ موجودند |
| SHA256 یکسان (روش ممیزی اول: cohort ۸۵۳) | **455/853 = 53.34%** | فقط جفت‌هایی که اسکریپت اول توانست باز کند |
| SHA256 یکسان روی هر ۹۱۹ با `-LiteralPath` | **نیازمند بررسی** | در تکمیلی محاسبهٔ مجدد کامل timeout نشد؛ از cohort ۸۵۳ گزارش ۵۳٪ معتبر برای «همان زیرمجموعه» باقی می‌ماند |

**علت ۶۶ فایل:** خطای مقایسهٔ PowerShell، نه حذف یا فایل خالی (**واقعیت تأییدشده** — نمونه مسیرها: `app\admin\pages\[id]\editor\page.tsx`, `app\api\admin\categories\[id]\route.ts`, …).

### 1.3 شباهت منطقی — `src/lib/db/schema/index.ts`

| معیار | SEO | partpaya | مشترک | فقط SEO | فقط partpaya |
|--------|-----|----------|--------|---------|--------------|
| نام جدول `pgTable("…")` | **84** | **87** | **79** | bot_content_revisions, bot_preview_tokens, bot_proposed_actions, email_outbox_messages, gsc_analytics_cache | ad_posting_tariffs, classified_ad_*, contractor_documents, support_tickets, user_wallets, website_member_subscriptions (+ جداول وابسته) |
| hash فایل schema | متفاوت | متفاوت | — | `Get-FileHash` دو فایل یکسان **نیست** |

روش: `Select-String pgTable\("([^"]+)"` روی هر `schema/index.ts`.

### 1.4 `sidebar-config.ts`

**واقعیت تأییدشده:** hash دو فایل **متفاوت** (`3BCD54AB…` vs `B0DEFA78…`). partpaya بخش‌های اضافه/متفاوت در سایدبار (آگهی، پیمانکار، کیف پول) — **نیازمند بررسی** خط‌به‌خط؛ هر دو از همان ساختار `adminSidebarSections` استفاده می‌کنند.

### 1.5 `src/app/api` و `src/app/admin`

| لایه | SEO | partpaya | مشترک (نام endpoint `route.ts`) |
|------|-----|----------|----------------------------------|
| فایل زیر `api/` | 241 | 229 | **167** endpoint |
| فقط SEO | 74 endpoint | شامل **`bot/v1/*` = 40** |
| فقط partpaya | 62 endpoint | آگهی، member، peymankar، … |
| فایل زیر `admin/` | 110 | 144 | **نیازمند بررسی** diff دقیق صفحه |

### 1.6 `src/lib/services/*.ts`

| نسخه | تعداد فایل سرویس |
|--------|------------------|
| SEO | **46** |
| partpaya | **60** |

**فقط partpaya (نمونه):** `classified-ad.service.ts`, `contractor-registration.service.ts`, `wallet.service.ts`, `agahi-payment.service.ts`, …  
**فقط SEO (نمونه):** `entrepreneur-renewal-payment.service.ts` (در partpaya حذف/جایگزین شده — **استنباط فنی**).

### 1.7 `src-partpaya/`

**واقعیت تأییدشده:** `src-partpaya/README.md` — خارج از build؛ در تحلیل منطق زندهٔ `src/` لحاظ **نشده**.

---

## 2. ساختار مشترک — **واقعیت تأییدشده**

هر دو:

- `package.json` با نام `seo-platform`, Next 15.2.9
- پوشه‌ها: `src/app`, `src/lib`, `src/components`, `drizzle.config.ts`
- Drizzle schema: `src/lib/db/schema/index.ts`
- migrations SQL در `src/lib/db/migrations/`
- پنل `src/app/admin/*` و API `src/app/api/*`
- i18n: `src/lib/i18n/config.ts` (fa/en/ar, RTL)
- Auth: `src/auth.config.ts` + next-auth v5 beta

---

## 3. تفاوت‌های شاخص — **واقعیت تأییدشده**

| موضوع | SEO | SEO-partpaya | منبع |
|--------|-----|--------------|------|
| React نسخه lock در package | 19.2.1 | 19.0.0 | `package.json` |
| GSAP | در package SEO اصلی (فایل خوانده‌شده) بدون gsap | `gsap`, `@gsap/react` | partpaya `package.json` |
| پوشه اضافه | — | `src-partpaya/` (۳۰۱+ فایل) | glob |
| وضعیت `src-partpaya` | — | README: خارج از بیلد | `src-partpaya/README.md` |
| اسکریپت‌های npm | `handoff:production`, `sync:host` و ... | برخی اسکریپت‌ها کمتر در فایل خوانده‌شده | مقایسه `package.json` |

**نیازمند بررسی:** تفاوت دقیق `next.config.ts`, `tsconfig`, محتوای ۳۹۸ فایل مشترک با hash متفاوت.

---

## 4. منطق مشترک قابل استفاده برای Portrait (با برچسب)

> **تصحیح برچسب (ممیزی سوم):** ادعاهای این بخش که فقط از نام مسیر admin/sidebar آمده و بدنه در §۷ خوانده نشده، **استنباط فنی** محسوب می‌شوند مگر در §۷ «یکسان (بایت)» ثبت شده باشد.

### مدیریت محتوا — **واقعیت تأییدشده**

- صفحات، وبلاگ، رسانه، نویسندگان، دسته‌بندی: مسیرهای admin در `sidebar-config.ts`
- TipTap در dependencies

### هوش مصنوعی — **واقعیت تأییدشده**

- Admin: `/admin/ai/*` در sidebar
- API: `src/app/api/ai/generate`, `image`, `video`, ...
- تنظیمات provider در `.env.example` (نام کلیدها)

### سئو — **واقعیت تأییدشده**

- Rank tracker, GSC, crawler, schema, sitemap routes (`src/app/sitemap*.xml`, `robots.ts`)

### تنظیمات — **واقعیت تأییدشده**

- `/admin/settings/modules`, homepage, shop, cache, users

### مدیریت سازمانی — **واقعیت تأییدشده**

- کاربران: `/admin/settings/users`, API `api/admin/users/*`
- گزارش پرسنل: `/admin/settings/staff-performance`

### درخواست‌ها (مرتبط با Portrait) — **واقعیت تأییدشده**

- مشاوره، تماس، پیش‌فاکتور/فاکتور خدمات و اشتراک — بخش `requests` در sidebar
- سرویس‌ها: `src/lib/services/request.service.ts`, `consultation-plus.service.ts`

---

## 5. موارد ممنوع — جستجوی جامع (تکمیلی 2026-12-04)

محدوده: `src/**` و `src/lib/db/**` هر دو پروژه؛ پسوند `ts, tsx, sql` (بدون `node_modules`).

### 5.1 راه‌اندازان

| نسخه | نتیجه | شواهد |
|------|--------|--------|
| SEO | **وجود دارد** | `sidebar-config.ts` بخش `rahandazan`; جدول `entrepreneurs`, `entrepreneur_*` در `schema/index.ts` (~خط 1432+); مسیر `src/app/[locale]/rahandazfastfood/` |
| partpaya | **وجود دارد** | همان جداول + UI/API راه‌انداز؛ `AdminSidebar.tsx` / `sidebar-config.ts` |

### 5.2 آگهی‌ها (`agahi`, `ads`, `advert`, `آگهی`, `classified`)

| نسخه | نتیجه | جستجو |
|------|--------|--------|
| SEO | **یافت نشد** | `rg` روی `src/**/*.{ts,tsx,sql}` — **۰ match** برای `agahi|classified|ad_categories` (نام فایل/محتوا) |
| partpaya | **وجود دارد** | **~۱۳۳+ فایل** match؛ نمونه: `classified_ads`, `lib/services/classified-ad.service.ts`, `app/api/admin/classified-ads/`, `app/[locale]/agahi/[slug]/page.tsx`, `ad_posting_tariffs` در schema |

### 5.3 پیمانکاران (`peymankar`, `contractor`, `پیمانکار`) و رابطه `entrepreneur`

| نسخه | پیمانکار صریح | entrepreneur |
|------|----------------|----------------|
| SEO | **یافت نشد** در `src` (`contractor|peymankar|پیمانکار` → **۰**) | **وجود دارد** — جدول `entrepreneurs` = پروفایل **راه‌انداز** (fast-food vertical): `fullName`, `cityId`, `entrepreneur_portfolios`, نه برچسب «پیمانکار» در schema |
| partpaya | **وجود دارد** — `contractor_documents`, `components/peymankar/*`, `app/api/peymankar/`, `app/peymankar/dashboard/page.tsx` | **وجود دارد** — همان دامنه راه‌انداز + مسیرهای `member/become-contractor`, `api/member/contractor-upgrade` |

**استنباط فنی (نه قطعیت):** `entrepreneur-*` در این کدبیس به ماژول **راه‌اندازان** تعلق دارد؛ **پیمانکار** در partpaya ماژول UI/API جدا (`peymankar`) است — هم‌معنا با entrepreneur **بدون شاهد مستقیم نام‌گذاری** فرض نشود.

---

## 6. ضعف‌ها / ریسک — **استنباط فنی** (نیازمند تأیید با اجرا)

| موضوع | برچسب | توضیح |
|--------|--------|--------|
| next-auth beta | واقعیت | نسخه 5 beta در SEO |
| پیچیدگی domain | استنباط | ~100 جدول + migrations زیاد |
| دامنه سفارشی fastfood در env نمونه | واقعیت | کامنت در `.env.example` مربوط به پروژه دیگر |
| انبار untracked زیاد در SEO git | واقعیت | 3024 وضعیت |

---

## 7. مقایسهٔ بدنهٔ کد (ممیزی سوم) — قابلیت‌های مجاز

روش: `Get-FileHash -LiteralPath`؛ در صورت `same=False` خواندن بدنهٔ فایل نماینده.

**خارج از مقایسهٔ «بهتر» (فقط نام):** آگهی، پیمانکار، کیف پول عضو، `classified_*` (partpaya).

| قابلیت | فایل SEO | فایل partpaya | hash | تفاوت منطقی | نتیجه |
|--------|----------|---------------|------|--------------|--------|
| مدیریت صفحات/مقالات | `lib/services/page.service.ts` | همان | متفاوت | 538 vs 531 خط؛ منطق CRUD `pages.type` شامل `blog` — **نیازمند بررسی** diff دقیق خط‌به‌خط | **نیازمند بررسی** |
| رسانه | `lib/services/media.service.ts` | همان | متفاوت | 116 vs 126 خط | **نیازمند بررسی** |
| دسته‌بندی | `lib/services/category.service.ts` | همان | متفاوت | SEO 241 خط > partpaya 206 | **استنباط فنی:** SEO احتمالاً غنی‌تر؛ diff خوانده نشد |
| تنظیمات AI | `app/api/admin/ai/settings/route.ts` | همان | متفاوت | SEO: `videoModel` در schema اعتبارسنجی credentials (`SettingsSchema` ~خط ۴۰)؛ partpaya بدون `videoModel` | **SEO بهتر** برای تولید ویدیو |
| تولید محتوا | `app/api/ai/generate/route.ts` | همان | **یکسان** | — | **یکسان (بایت)** |
| مصرف AI | `lib/ai/usage-limits.ts` | همان | **یکسان** | `ai_jobs` + env limits | **یکسان** |
| متادیتا SEO | `lib/seo/metadata.ts` | همان | متفاوت | **نیازمند بررسی** | — |
| Sitemap | `lib/sitemap/url-sources.ts` | همان | متفاوت | SEO: entrepreneur URLs؛ partpaya: + `classifiedAds`, `entrepreneurProjectPassports` | **هر دو نامناسب Portrait**؛ SEO کم‌تر آلودگی vertical |
| Canonical/robots | `app/robots.ts` | همان | متفاوت | **نیازمند بررسی** | — |
| Schema DB | `lib/db/schema/index.ts` | همان | متفاوت | جداول bot/GSC فقط SEO؛ classified/contractor فقط partpaya | برای Portrait هر دو باید حذف شوند |
| تنظیمات سایت | `lib/services/site-settings.service.ts` | همان | متفاوت | 152 vs 192 خط | **نیازمند بررسی** |
| نقش/دسترسی | `lib/services/permission.service.ts` | همان | **یکسان** | | **یکسان** |
| کاربران admin | `app/api/admin/users/route.ts` | همان | متفاوت | 173 vs 175 خط | **نیازمند بررسی** |
| درخواست‌ها | `lib/services/request.service.ts` | همان | متفاوت | SEO: `updateContact`/`updateConsultation` با patch؛ partpaya فقط `update*Status` | **SEO بهتر** (PATCH انعطاف‌پذیر) |
| پیش‌فاکتور/فاکتور | `lib/services/proforma.service.ts`, `invoice.service.ts` | همان | **یکسان** | | **یکسان** |
| نویسندگان | `lib/services/author.service.ts` | همان | **یکسان** | | **یکسان** |
| استعلام محصول | `lib/services/inquiry.service.ts` | همان | **یکسان** | `inquiries` schema | **یکسان** |

**انجام‌نشده (زمان/اولویت):** مقایسهٔ بدنه برای «گزارش مدیریتی» (`reports` service)، چند route جزئی admin.

### 7.1 تمایز درخواست پروژه vs تولید محتوا (SEO)

### درخواست مشتری — **واقعیت تأییدشده** (`schema/index.ts`)

| مدل | فیلدهای شاخص | وضعیت پیش‌فرض |
|------|----------------|----------------|
| `consultation_requests` | name, phone, serviceType, budget, message | `status` default `new` |
| `inquiries` | productId, requestType, quantity, message | `pending` |
| `consultation_plus_requests` | requestNumber, followups/events جدا | `in_progress` |
| `client_projects` | clientName, domain, settings JSON | `active` — **استنباط فنی:** پورتال SEO client نه workflow Portrait کامل |

سرویس: `request.service.ts`, `inquiry.service.ts`, `consultation-plus.service.ts`.

### تولید محتوا AI — **واقعیت تأییدشده**

| مدل/کد | نقش |
|--------|------|
| `ai_jobs` | type/status/prompt/result؛ `userId` اختیاری — ابزار **ادمین** |
| `pages.provenance`, `aiGenerationHistory` | ردپای AI روی محتوا |
| `lib/ai/usage-limits.ts` | سقف روز/ماه از `ai_jobs` |

**جستجوی `content_request` در `src` → ۰** — سفارش تولید محتوا **توسط مشتری** با تحویل در مرجع **یافت نشد**.

### برای Portrait (**قطعی کاربر**)

- **درخواست پروژه:** الهام از consultation/inquiry؛ معادل کامل → **باید طراحی شود**.
- **درخواست تولید محتوا:** الهام از `ai_jobs` + CMS؛ گردش سفارش مشتری → **باید طراحی شود**.

---

## 8. قابلیت‌های قابل استفاده در Portrait (محور ۱۷ — خلاصه)

| قابلیت | منبع | برچسب |
|---------|--------|--------|
| i18n fa/en/ar + RTL | SEO `lib/i18n` | واقعیت — الهام برای فارسی‌سازی |
| AI content pipeline | SEO admin/ai | واقعیت |
| SEO hub | SEO admin/seo | واقعیت |
| سیستم درخواست و فاکتور | SEO requests | واقعیت — نزدیک به project/content request |
| ماژول راه‌اندازان | SEO | **ممنوع** |
| فروشگاه محصول SEO | SEO shop | نیازمند نیازسنجی vs Acount |

---

## 9. Bot API (فقط SEO) — **واقعیت تأییدشده**

| موضوع | شواهد |
|--------|--------|
| مسیرها | **۴۰** فایل `src/app/api/bot/v1/**/route.ts` (glob) — partpaya: پوشه **وجود ندارد** |
| هدف | ویرایش/پیشنهاد محتوا، SEO، media، revision — OpenAPI در `api/bot/v1/openapi/route.ts` |
| احراز هویت | Bearer token؛ `withBotAuth` در `src/lib/bot-api/route-handler.ts`؛ hash توکن SHA256 در `src/lib/bot-api/tokens.ts`؛ ذخیره در `site_settings` کلید `BOT_API_SETTINGS_KEY` (نام کلید در کد، بدون مقدار) |
| تلگرام/بله/کانال | **یافت نشد** در `src/app/api/bot` — این API برای **اتوماسیون محتوا/ادمین** است نه messenger |
| فروشگاه/سفارش | برخی scopeها `write/product` — `api/bot/v1/write/product/route.ts` (CMS محصول SEO) |

**تناسب Portrait:** تولید/ویرایش محتوا و SEO → **نیازمند نیازسنجی**؛ entangled با راه‌انداز در برخی endpointها (`write/entrepreneur-portfolio`) → **نامتناسب** همان route.

## 10. Acount ربات/کانال (ارجاع)

جستجوی جامع در Acount در `docs/ACOUNT_STORE_ANALYSIS.md` § ربات — نتیجه: **یافت نشد** (به‌جز false positive در `package-lock.json`).

---

**آخرین به‌روزرسانی:** 2026-12-04