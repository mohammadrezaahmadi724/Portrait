# url-map.md — مأموریت ۲۹

## تصمیم سئو (یکسان در کل پروژه)

**گزینه (الف) — پیشنهادی، اجراشده:** نشانی تمیز بدون `.html` canonical است؛ هر درخواست قدیمی `*.html` با **route handler** در `app/<name>.html/route.ts` یا مسیر معادل **۳۰۱** به نشانی تمیز می‌رود.

**دلیل:** HTML خام حذف می‌شود؛ لینک‌های داخلی و sitemap روی مسیرهای پایدار Next می‌مانند؛ middleware/rewrite ممنوع است.

## نقشه مسیرها

| مسیر قدیمی | نشانی تمیز | منبع محتوا | ورودی‌ها (grep خلاصه) | ریدایرکت |
|------------|------------|------------|----------------------|----------|
| `/` (index.html + app/route.js حذف شد) | `/` | Legacy main + CMS بخش‌ها | منو، فوتر، لینک‌های داخلی | — |
| `/about.html` | `/about` | `page-source/about.html` (موقت) / CMS | منو، فوتر | 301 |
| `/team.html` | `/team` | همان | منو | 301 |
| `/service.html` | `/service` | همان | منو، مگامنو قالب قدیمی | 301 |
| `/service-details.html` | `/service/details` | همان (+ slug آینده از shop) | کارت‌های خدمت | 301 |
| `/blog.html` | `/blog` | همان (+ articles آینده) | منو | 301 |
| `/blog-details.html` | `/blog/details` یا `/blog/[slug]` (هدف) | articles | لیست blog | 301 → `/blog/details` فعلاً |
| `/project.html` | `/project` | cms_projects (هدف) / legacy | منو | 301 |
| `/project-details.html` | `/project/details?slug=` | cms_projects | کارت پروژه | 301 |
| `/contact.html` | `/contact` | CMS + فرم تماس | منو، فوتر | 301 |
| `/ai-marketing.html` | `/ai-marketing` | CMS sections | منو | 301 |
| `/ai-chatbot.html` | `/ai-chatbot` | CMS sections | منو، لینک خدمت | 301 |
| `/career.html` | `/career` | CMS + jobs | فوتر/منو | 301 |
| `/career-details.html` | `/career/details?slug=` | cms jobs | career list | 301 |
| `/privacy-policy.html` | `/privacy-policy` | cms_site_pages + پیش‌نویس | فوتر | 301 |
| `/terms-conditions.html` | `/terms-conditions` | cms_site_pages + پیش‌نویس | فوتر | 301 |
| `/a.params.html` | — | — | بدون لینک | **410** |
| `/e.html` | — | — | بدون لینک | **410** |
| `/index04b9.html` | `/` | دمو قالب | بدون لینم | 301 → `/` |
| `/portrait-cms/articles` (قدیمی) | همان یا 301 به `/blog` | articles پنل | پنل CMS | **نیازمند تصمیم** (شاخه ۱۱) |

## مهاجرت دور ۲۸ (در نقشه)

| مسیر | نشانی تمیز | وضعیت مأموریت ۲۹ |
|------|------------|------------------|
| `/contact.html` | `/contact` | صفحه `(site)/contact` + 301 |
| `/ai-chatbot.html` | `/ai-chatbot` | `(site)/ai-chatbot` + حذف `page.tsx` متداخل |
| `/career.html` | `/career` | `(site)/career` |
| `/career-details.html` | `/career/details` | `(site)/career/details` |
| `/project-details.html` | `/project/details` | `(site)/project/details` |