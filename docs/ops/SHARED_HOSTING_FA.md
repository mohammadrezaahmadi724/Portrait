# راه‌اندازی Portrait روی هاست اشتراکی (و VPS سبک)

Portrait یک اپلیکیشن **Node.js + Next.js** با **PostgreSQL** است. روی هاست اشتراکیِ کلاسیک (فقط cPanel و PHP، بدون Node) اجرای مستقیم ممکن نیست؛ یا باید **Node روی هاست** داشته باشید یا سایت را پشت **VPS / سرویس Node** ببرید و دیتابیس را جدا نگه دارید.

**لپ‌تاپ ویندوز / توسعهٔ محلی:** `docs/ops/LOCAL_SETUP_FA.md` — دستورات `cp` و `~/portrait` زیر فقط روی **سرور Linux (SSH)** هستند، نه PowerShell لوکال.

## پیش‌نیازها

| مورد | نسخه / توضیح |
|------|----------------|
| Node.js | **24.22.3** (طبق `engines` در package.json) |
| PostgreSQL | نسخهٔ پشتیبانی‌شده توسط هاست یا سرویس ابری (مثلاً همان دیتابیس managed) |
| دامنه | مثلاً `portraitads.ir` با SSL |
| cron | برای صف کارها هر ۵ دقیقه (`docs/ops/CRON.md`) |

## سناریو ۱ — هاست اشتراکی با Node (cPanel → Setup Node.js App)

۱. در cPanel اپ Node بسازید و ریشهٔ پروژه را به پوشهٔ deploy (مثلاً `portrait`) اشاره دهید.  
۲. روی سرور (SSH یا ترمینال هاست):

```bash
cd ~/portrait
npm ci
cp .env.example .env
# مقادیر را در .env پر کنید (DATABASE_URL، SESSION_SECRET، SITE_URL، ...)
npm run build
```

۳. **Start command** را `npm run start` یا `node node_modules/next/dist/bin/next start -p $PORT` بگذارید (طبق مستند هاست).  
۴. دامنه را به اپ Node متصل کنید؛ در صورت وجود reverse proxy، `TRUST_PROXY=1` را در env قرار دهید.  
۵. `public/` و فایل‌های استاتیک توسط Next سرو می‌شوند؛ نیازی به کپی جداگانهٔ `index.html` قدیمی نیست.

### متغیرهای env ضروری برای بالا آمدن اولیه

```env
DATABASE_URL=postgres://user:pass@127.0.0.1:5432/portrait
# روی هاست واقعی: به‌جای 127.0.0.1 از hostname دیتابیس در پنل استفاده کنید (کلمهٔ host در docs placeholder بود)
SESSION_SECRET=حداقل-۱۶-کاراکتر-تصادفی
SITE_URL=https://portraitads.ir
CRON_SECRET=توکن-تصادفی-برای-cron
```

بقیهٔ کلیدها طبق ماژول‌هایی که روشن می‌کنید در `.env.example` است.

### دیتابیس

```bash
npm run db:migrate
DATABASE_URL=... PORTRAIT_BOOTSTRAP_ADMIN_EMAIL=... PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD=... node db/scripts/create-admin.mjs
```

پیش از migrate روی دیتابیس پروداکشن بکاپ بگیرید: `docs/ops/BACKUP_POSTGRES.md`.

### رمز ورود روی هاست (مهم)

| هدف | اسکریپت | رمز کجا؟ |
|-----|---------|----------|
| **ادمین اصلی سایت** | `create-admin.mjs` | خودتان در env می‌گذارید: `PORTRAIT_BOOTSTRAP_ADMIN_EMAIL` + `PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD` (در repo ذخیره نشود) |
| **۴ حساب تست QA** (`*.test`) | `create-test-accounts.mjs` | فقط روی **همان ماشینی** که اسکریپت را زده‌اید: `.local/test-credentials.md` — روی سرور پروداکشن معمولاً اجرا نکنید مگر DB واقعاً `*_test` باشد |

```bash
# بعد از migrate — ادمین (رمز = همان مقدار PASSWORD در env)
export PORTRAIT_BOOTSTRAP_ADMIN_EMAIL=admin@yourdomain.com
export PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD='رمز-قوی-که-خودتان-می‌گذارید'
node --env-file=.env db/scripts/create-admin.mjs
```

تولید تصادفی در ترمینال (`openssl rand` و مشابه) برای **SESSION_SECRET** / **CRON_SECRET** است، نه برای ساخت خودکار فایل رمز کاربر. فایل `.local/test-credentials.md` فقط بعد از اجرای **موفق** `create-test-accounts.mjs` ساخته می‌شود (نیاز: `PORTRAIT_ALLOW_TEST_SEED=1` و نام DB با پسوند `_test` یا `_staging`).

## سناریو ۲ — هاست اشتراکی فقط PHP (بدون Node)

این مخزن **استاتیک export کامل** نیست (API، پنل، Drizzle، ISR و …). گزینه‌های عملی:

- **VPS ارزان** یا **سرویس PaaS** (Node + Postgres) برای اپ؛ هاست اشتراکی فقط DNS/ایمیل.  
- یا **هاست دیگر با Node** و اتصال به PostgreSQL managed.

## Cron صف (الزامی برای ایمیل/پیامک/وب‌هوک در صف)

هر ۵ دقیقه (wget/curl از cron cPanel):

```bash
curl -sS -X POST "https://portraitads.ir/panel/api/queue/process" \
  -H "Authorization: Bearer YOUR_CRON_SECRET" \
  -H "X-Worker-Id: cron-queue"
```

جزئیات: `docs/ops/CRON.md`.

## HTTPS و پروکسی

- `SITE_URL` باید با `https://` واقعی یکی باشد.  
- پشت CDN یا nginx: `TRUST_PROXY=1` و در صورت نیاز `TRUST_PROXY_HOPS`.  
- محدودیت نرخ ورود بر اساس IP بدون `TRUST_PROXY` غیرفعال می‌ماند.

## فضای ذخیره و آپلود

- فایل‌های قالب: `public/assets/`  
- دانلود محصولات (ماژول store): `DOWNLOAD_STORAGE_ROOT` روی دیسک قابل نوشتن هاست  
- لاگ خطا را از پنل هاست یا `journalctl` (VPS) ببینید

## استقرار بدون از دست دادن سرویس

```bash
git pull   # یا آپلود آرتیفکت build
npm ci
npm run build
# restart اپ از پنل Node یا pm2/systemd
```

روی محیط توسعه `next dev` را برای پروداکشن استفاده نکنید.

## بررسی بعد از deploy

```bash
SMOKE_BASE=https://portraitads.ir node scripts/smoke-http.mjs
PORTRAIT_VERIFY_BASE=https://portraitads.ir node scripts/verify-pages.mjs
```

از ماشین خودتان؛ روی سرور پروداکشن معمولاً فقط build/start و migrate اجرا می‌شود.

## امنیت

- `.env` هرگز در git نباشد.  
- `SESSION_SECRET` و کلیدهای رمزنگاری قوی و منحصربه‌فرد.  
- ماژول‌های حساس (`SMS_IR_SEND_ENABLED`, `EMAIL_SEND_ENABLED`, …) تا زمان آماده بودن `false` بمانند.  
- `CRON_SECRET` فقط در cron سرور نگه داشته شود.

## پشتیبانی هاست ایرانی (چک‌لیست قبل از خرید)

- [ ] Node.js 24.x روی پنل  
- [ ] امکان cron هر ۵ دقیقه  
- [ ] PostgreSQL خارجی یا همان هاست  
- [ ] SSL رایگان (Let’s Encrypt)  
- [ ] حداقل ۱GB RAM برای `next build` (build را می‌توان روی CI یا ماشین local انجام و `.next` را آپلود کرد)

اگر هاست فقط «HTML + PHP» است، برای Portrait مناسب نیست مگر VPS جدا برای Node داشته باشید.