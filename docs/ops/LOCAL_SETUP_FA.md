# راه‌اندازی محلی Portrait (لپ‌تاپ / Windows)

این سند برای **توسعه روی سیستم خودتان** است. دستورات بخش ۲۰–۲۴ فایل `SHARED_HOSTING_FA.md` برای **SSH روی سرور Linux** است؛ روی ویندوز همان‌ها (`cp`، `~/portrait`) را عیناً نزنید.

## ۱. پیش‌نیاز

| مورد | توضیح |
|------|--------|
| Node.js | **24.22.3** — `node -v` |
| PostgreSQL | لوکال (نصب رسمی / Docker) یا دیتابیس ابری با دسترسی از IP شما |
| Git + مخزن | پوشهٔ پروژه، مثلاً `D:\...\Portrait` |

اگر `npm run dev` خطا داد `'next' is not recognized` یعنی **هنوز `npm ci` نزده‌اید** — وابستگی‌ها نصب نیست.

## ۲. نصب وابستگی‌ها (همیشه اول)

```powershell
cd "D:\had va bz1 bz2\bz52Portrait\Portrait"
npm ci
```

بعد از این، `node_modules\.bin\next.cmd` باید وجود داشته باشد.

## ۳. فایل env

```powershell
Copy-Item .env.example .env
# یا برای Next: Copy-Item .env.example .env.local
```

حداقل این‌ها را پر کنید:

```env
# @host در مستندات فقط placeholder است — حتماً 127.0.0.1 یا localhost بگذارید
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/portrait_test
SESSION_SECRET=حداقل-۱۶-کاراکتر-hex-یا-تصادفی
SITE_URL=http://localhost:3000
CRON_SECRET=هر-رشته-تصادفی
PORTRAIT_ALLOW_TEST_SEED=1
```

### ساخت `SESSION_SECRET` در PowerShell (اختیاری)

```powershell
$b = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($b); $rng.Dispose()
-join ($b | ForEach-Object { $_.ToString('x2') })
```

این فقط **کلید امضای کوکی** است؛ **رمز ورود کاربر نیست**.

### فرمت `DATABASE_URL`

- پیشوند: `postgresql://` یا `postgres://`
- اگر پسورد کاراکتر خاص دارد، باید **URL-encode** شود.
- برای اسکریپت حساب‌های تست، **نام دیتابیس** باید به `_test` یا `_staging` ختم شود، مثلاً `portrait_test` نه `portrait`.

### اتصال به Postgres — چک سریع (بدون psql)

در docs عبارات **`USER`** و **`PASSWORD`** فقط جای‌نگهدارند — در `.env` باید **کاربر و رمز واقعی Postgres** باشد (معمولاً کاربر `postgres` و رمزی که هنگام نصب pgAdmin گذاشته‌اید).

```powershell
node --env-file=.env scripts/db/ping.mjs
```

خروجی موفق: `{"ok":true,"database":"portrait_test","user":"postgres"}`  
خطای `28P01` / `password authentication failed` = رمز در `DATABASE_URL` اشتباه است.

اگر پسورد `@` یا `#` دارد، در URL encode کنید (PowerShell):

```powershell
[uri]::EscapeDataString("رمز-شما")
```

مقدار خروجی را به‌جای پسورد خام در `postgresql://postgres:ENCODED@127.0.0.1:5432/portrait_test` بگذارید.

**pgAdmin (ویندوز):** Servers → PostgreSQL → راست‌کلیک → Connect — همان user/pass را در `DATABASE_URL` بگذارید.  
Query Tool:

```sql
CREATE DATABASE portrait_test;
```

`psql` روی PATH نیست خطای عادی است؛ همان `scripts/db/ping.mjs` کافی است.

رمز `postgres` را فراموش کرده‌اید: در pgAdmin از Properties کاربر postgres رمز جدید بگذارید، یا از مستند نصب PostgreSQL برای Windows روی «reset password» استفاده کنید، بعد `.env` را به‌روز کنید.

روی ویندوز اگر سرویس Postgres خاموش است: Services → `postgresql-x64-*` → Start.

خطاهای رایج:

| علامت | کار |
|--------|-----|
| `getaddrinfo ENOTFOUND host` | در `.env` هنوز `@host:` از مثال docs است — به `127.0.0.1` یا نام سرور واقعی عوض کنید |
| `ECONNREFUSED 127.0.0.1:5432` | Postgres خاموش یا پورت اشتباه |
| `28P01` / `password authentication failed for user "postgres"` | رمز در `DATABASE_URL` با pgAdmin یکی نیست؛ `USER:PASSWORD` از راهنما را عیناً نگذارید |
| `database "portrait_test" does not exist` | `CREATE DATABASE` |
| اتصال به هاست اشتراکی از خانه | در پنل هاست **Remote PostgreSQL** / IP مجاز را فعال کنید |

## ۴. مایگریشن

```powershell
npm run db:migrate
```

اگر `DATABASE_URL` خالی یا اشتباه باشد، اینجا اول خطا را می‌بینید.

## ۵. اجرای dev

```powershell
npm run dev
```

مرورگر: `http://localhost:3000`

`npm run build` برای توسعهٔ روزمره لازم نیست؛ فقط قبل از deploy.

---

## ۶. رمز ورود — دو مسیر جدا

### الف) حساب‌های QA تست (۴ ایمیل `*.test`)

رمز **خودکار** ساخته می‌شود و فقط در فایل محلی نوشته می‌شود؛ در git نیست.

**شرط:** `PORTRAIT_ALLOW_TEST_SEED=1` و نام DB مثل `portrait_test`.

```powershell
npm ci
node --env-file=.env db/scripts/create-test-accounts.mjs
```

خروجی موفق:

```json
{"ok":true,"file":"...\\.local\\test-credentials.md","accounts":4}
```

رمزها را باز کنید:

```powershell
notepad .local\test-credentials.md
```

اگر فایل نیست → اسکریپت موفق نبوده (پایین «عیب‌یابی»).

لیست ایمیل‌ها: `docs/qa/accounts.md` — ورود ادمین/استاف: `/panel/login`، مشتری: `/login`.

### ب) ادمین واقعی (پروداکشن یا دلخواه)

رمز را **خودتان** در env می‌گذارید؛ فایل `.local/test-credentials.md` ساخته **نمی‌شود**.

```powershell
$env:PORTRAIT_BOOTSTRAP_ADMIN_EMAIL="you@example.com"
$env:PORTRAIT_BOOTSTRAP_ADMIN_PASSWORD="YourStrongPasswordHere"
node --env-file=.env db/scripts/create-admin.mjs
```

یا همان سه متغیر را یک‌خط در `.env` (موقت) بگذارید و بعد خطوط bootstrap را حذف کنید.

---

## ۷. عیب‌یابی «رمز صادر نشد»

| وضعیت | علت |
|--------|------|
| فقط hex در ترمینال دیدید | آن `SESSION_SECRET` است، نه رمز کاربر |
| `next is not recognized` | `npm ci` نزده‌اید |
| `Cannot find package 'postgres'` | همان — `npm ci` |
| `Refusing: test DB + PORTRAIT_ALLOW_TEST_SEED=1 required` | نام DB باید `*_test` یا `*_staging` باشد و `PORTRAIT_ALLOW_TEST_SEED=1` |
| خطای اتصال Postgres | `DATABASE_URL` یا سرویس DB |
| `relation "users" does not exist` | اول `npm run db:migrate` |

## ۸. ترتیب پیشنهادی (چک‌لیست)

1. [ ] `npm ci`
2. [ ] Postgres بالا + `CREATE DATABASE portrait_test`
3. [ ] `.env` با `DATABASE_URL` (رمز **واقعی**) و `SESSION_SECRET` و `PORTRAIT_ALLOW_TEST_SEED=1`
4. [ ] `node --env-file=.env scripts/db/ping.mjs` → `"ok":true`
5. [ ] `npm run db:migrate`
6. [ ] `node --env-file=.env db/scripts/create-test-accounts.mjs`
7. [ ] باز کردن `.local\test-credentials.md`
8. [ ] `npm run dev`

هاست پروداکشن: `SHARED_HOSTING_FA.md` و برای ادمین همانجا `create-admin.mjs` با رمزی که خودتان انتخاب می‌کنید.