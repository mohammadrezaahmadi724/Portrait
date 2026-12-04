# Portrait Project Context

**نام محصول:** Portrait Ads (قالب مرجع HTML: Aivora)  
**مسیر بررسی‌شده:** `D:\had va bz1 bz2\bz52Portrait\Portrait`  
**تاریخ آخرین بررسی:** 2026-12-04  
**تاریخ آخرین به‌روزرسانی (ارجاع تصمیمات):** 2026-12-04  
_(ممیزی اول تاریخ 2025-12-04 ثبت شده بود؛ بر اساس تاریخ سیستم `2026-12-04` اصلاح شد — اشتباه تایپی در جلسهٔ اول.)_  
**دامنه این سند:** فقط محتوای موجود در مسیر بالا؛ زیرپوشه‌های والد (`bz52Portrait`) در این ممیزی عمیق نشده‌اند.

---

## 1. خلاصه وضعیت

| موضوع | برچسب | خلاصه |
|--------|--------|--------|
| نوع پروژه | **واقعیت تأییدشده** | قالب استاتیک HTML/CSS/JS؛ بدون `package.json` یا سرور اپلیکیشن در این مسیر |
| بک‌اند / API | **واقعیت تأییدشده** | وجود ندارد (فایلی یافت نشد) |
| دیتابیس | **واقعیت تأییدشده** | وجود ندارد |
| صفحهٔ اصلی | **واقعیت تأییدشده** | `index.html` — قالب «Ai Agency» انگلیسی |
| مستندات قبلی | **واقعیت تأییدشده** | قبل از این ممیزی، `PORTRAIT_PROJECT_CONTEXT.md` و `docs/` وجود نداشتند؛ اکنون ایجاد شده‌اند |
| تصمیم‌های تأییدشده محصول و معماری | **قطعی (تصمیم کاربر)** / **قطعی (تأیید کاربر روی پیشنهاد معمار)** | از 2026-12-04 در `docs/DECISION_LOG.md` (شامل سیزده خواسته، محصول ۱–۳۰، نامبرلند، جهت معمار)؛ یافته‌های ممیزی قالب این سند تغییر نکرده |

---

## 2. ساختار پوشه‌ها (محور ۱)

**برچسب: واقعیت تأییدشده**

### سطح ریشه

فایل‌های HTML صفحات (۱۹ فایل در ریشه، نمونه):

- `index.html`, `about.html`, `service.html`, `service-details.html`
- `project.html`, `project-details.html`
- `blog.html`, `blog-details.html`
- `contact.html`, `team.html`, `career.html`, `career-details.html`
- `ai-marketing.html`, `ai-chatbot.html`
- `privacy-policy.html`, `terms-conditions.html`
- `index04b9.html`, `a.params.html`, `e.html`

پوشهٔ اصلی دارایی:

- `assets/` — شامل `css/`, `js/`, `img/`, `fonts/` (و تعداد زیادی فایل `.html` داخل `img/` که از HTTrack کپی شده‌اند)

**تعداد تقریبی فایل در Workspace (glob):** ۴۰۴ فایل — عمدتاً HTML و دارایی‌های قالب.

**بررسی‌نشده / محدود:**

- محتوای کامل هر زیرشاخهٔ `assets/js` و همهٔ اسکریپ‌های سفارشی (فقط نمونهٔ `index.html` خوانده شد)
- پروژه‌های هم‌نام در مسیرهای دیگر (فقط این پوشه)

---

## 3. فناوری‌ها و نسخه‌ها (محور ۲)

**برچسب: واقعیت تأییدشده** (از فایل‌های داخل Portrait)

| منبع | فناوری |
|------|---------|
| `index.html` | HTML5، `lang="zxx"` |
| `index.html` | Bootstrap (`assets/css/bootstrap.min.css`) |
| `index.html` | Font Awesome (`assets/css/fontawesome.css`) |
| `index.html` | Swiper, Odometer, jQuery UI, Magnific Popup, Animate.css (مسیر CSS در head) |
| — | **بدون** Node/npm، TypeScript، فریم‌ورک SPA در ریشه |

**برچسب: نیازمند بررسی**

- نسخهٔ دقیق Bootstrap/jQuery از روی فایل minified (بدون خواندن کامل header فایل‌های min)

---

## 4. قالب و هویت بصری (محور ۳)

**برچسب: واقعیت تأییدشده**

- عنوان صفحه: `Aivora - AI Agency & Technology HTML Template` — `index.html` خط ۱۴
- لوگو: `assets/img/logo/logo.svg`
- favicon: `assets/img/favicon.svg`
- کلاس بدنه: `ai-agency`
- هدر شفاف sticky، منوی چندسطحی، مگامنو
- کامنت HTML نشان می‌دهد قالب از `html.xpressbuddy.com/aivora/` با HTTrack آینه شده — `index.html` خطوط ۵–۶

**استنباط فنی:** برندینگ فعلی هنوز «Aivora» است؛ سفارشی‌سازی Portrait Ads در HTML دیده نشده (جز عنوان مأموریت کاربر).

---

## 5. صفحهٔ اصلی (محور ۴)

**برچسب: واقعیت تأییدشده**

- فایل: `index.html` (~۲۳۰۴ خط)
- **تأیید مأموریت:** بدون پیشنهاد بازنویسی یا الگوبرداری.

### اجزای ساختاری (تگ `section` + JS)

| # | عنصر | کلاس/شناسه | خط |
|---|--------|------------|-----|
| — | Preloader | `#preloader` | 43 |
| — | Header | `#xb-header-area` | 58 |
| 1 | Hero | `section.hero.hero-style` | 565 |
| 2 | About | `section.about` | 649 |
| 3 | Service | `section.service` | 701 |
| 4 | Feature | `section.feature` | 984 |
| 5 | Brand | `section.brand` | 1079 |
| 6 | Project | `section.project` | 1114 |
| 7–8 | Industries | `section.industries` (دو بلوک) | 1365, 1721 |
| 9 | Contact | `section.contact-section` | 1780 |
| 10 | Testimonial | `section.testimonial` | 1878 |
| 11 | Blog | `section.blog` | 2019 |
| — | Footer | `footer.footer-style-one` | 2133 |

**JS (خطوط 2267–2296):** `assets/js/jquery-3.7.1.min.js` … `main.js` (۱۸ اسکریپت لیست‌شده در grep).

---

## 6. زبان و RTL (محور ۵)

**برچسب: واقعیت تأییدشده**

- `html lang="zxx"` — `index.html` خط ۲
- متن رابط و منو: **انگلیسی** (مثال: `Home`, `About Us`, `Services`)
- در `index.html` مقدار `dir="rtl"` یافت نشد (جستجوی `dir`/`rtl`)
- آیکون‌ها: Font Awesome با کلاس‌های `far` (LTR-oriented layout Bootstrap پیش‌فرض)

### تکمیلی RTL — **واقعیت تأییدشده**

- `grep` در `assets/css/main.css`: الگوهای `dir: rtl`, `direction: rtl`, `[dir=rtl]` → **۰ match**
- در همان فایل: `flex-direction`, `row-reverse` برای layout عمومی (نه معادل i18n RTL)
- فایل‌های non-minified دیگر در `assets/css/` (به‌جز نام‌های min در bootstrap): همان جستجو — **زیرساخت RTL عمدی یافت نشد**
- `bootstrap.min.css` / `fontawesome.css`: فقط `animation-direction` یا کلاس‌های نام‌آور — **RTL محصولی نیست**

**نیازمند بررسی:** رفتار responsive بدون اجرای مرورگر.

---

## 7. بک‌اند (محور ۶)

**برچسب: واقعیت تأییدشده**

در مسیر Portrait:

- بدون `package.json`, `composer.json`, `requirements.txt`
- بدون پوشهٔ `src/`, `api/`, `server/`
- بدون فایل مهاجرت یا ORM

**استنباط فنی:** پیاده‌سازی محصول کامل باید در لایهٔ جدید یا ادغام با قالب انجام شود — **پیشنهاد معماری**. ادعای «بدون بک‌اند» فقط برای مسیر `Portrait/` است مگر در والد چیز دیگری اضافه شود (**فعلاً والد فقط همان پوشه است**).

---

## 8. دیتابیس (محور ۷)

**برچسب: واقعیت تأییدشده:** دیتابیسی در این پروژه وجود ندارد.

---

## 9. کاربران و احراز هویت (محور ۸)

**برچسب: واقعیت تأییدشده:** پیاده‌سازی نشده (بدون کد سرور/کلاینت اپ).

---

## 10. نقش‌ها و دسترسی (محور ۹)

**برچسب: واقعیت تأییدشده:** پیاده‌سازی نشده.

---

## 11. قابلیت‌های کسب‌وکار Portrait (هدف محصول)

**برچسب: نیازمند بررسی در کد Portrait** — سه جریان زیر در این پوشه پیاده نشده‌اند:

1. درخواست پروژه  
2. درخواست تولید محتوا  
3. فروشگاه خدمات و اشتراک  

**منبع منطق بالقوه (مرجع، نه Portrait):** پروژه‌های SEO و Acount — جزئیات در `docs/REFERENCE_PROJECTS_AUDIT.md`.

---

## 12. امنیت و فرم‌ها

**برچسب: واقعیت تأییدشده**

- فایل `.env` در Portrait یافت نشد.
- **۱۹ HTML ریشه** — `lang`: ۱۷× `zxx`، `privacy-policy.html` و `terms-conditions.html` → `en-us`؛ **هیچ‌کدام `dir=` ندارند**
- فرم‌ها (جستجوی `action=` در `*.html` ریشه):
  - جستجوی هدر: `action="#"` (همهٔ صفحات)
  - تماس: `action="#!"` — `contact.html` خط ۶۶۹؛ `index.html` خط ۱۸۱۱
  - **سرویس خارجی / endpoint بک‌اند متصل نیست** (placeholder قالب)
- فایل‌های زائد HTTrack: `index04b9.html`, `a.params.html`, `e.html`؛ **۱۹۴** فایل `*.html` زیر `assets/img/` (آینهٔ HTTrack) — **شناسایی فقط؛ حذف نشده**

### پوشهٔ والد `D:\had va bz1 bz2\bz52Portrait\`

**واقعیت تأییدشده:** سطح اول فقط `Portrait/` — **بک‌اند یا مخزن جدا در والد یافت نشد** (فقط فهرست سطح اول؛ محتوای عمیق خارج از `Portrait/` خوانده نشده).

---

## 13. تست‌ها

**برچسب: واقعیت تأییدشده:** چارچوب تست در Portrait وجود ندارد.

---

## 14. وضعیت Git

**برچسب: واقعیت تأییدشده:** مسیر Portrait مخزن git نیست (`git rev-parse` ناموفق).

---

## 15. مستندات مرتبط (ایجادشده در این ممیزی)

| فایل | نقش |
|------|-----|
| `docs/REFERENCE_PROJECTS_AUDIT.md` | ممیزی همهٔ پروژه‌ها |
| `docs/SEO_COMPARISON.md` | مقایسه خانواده SEO |
| `docs/ACOUNT_STORE_ANALYSIS.md` | فروشگاه Acount |
| `docs/ERP_DESIGN_ANALYSIS.md` | UX/UI ERP |
| `docs/PORTRAIT_ARCHITECTURE.md` | پیشنهاد معماری |
| `docs/DEVELOPMENT_ROADMAP.md` | پیشنهاد نقشه راه |
| `docs/DECISION_LOG.md` | لاگ تصمیم |

---

## 16. بخش‌های عمداً بررسی‌نشده در Portrait

- محتوای کامل همهٔ صفحات HTML غیر از نمونهٔ `index.html`
- همهٔ فایل‌های JS و وابستگی runtime قالب
- استقرار/هاستینگ (بدون فایل deploy در Portrait)