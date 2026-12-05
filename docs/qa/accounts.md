# حساب‌های تست (DB تست محلی)

> رمزها در repo نیستند. پس از اجرای اسکریپت ساخت حساب، رمزها در `.local/test-credentials.md` روی **همان ماشین** ذخیره می‌شوند.  
> راهنمای کامل: `docs/ops/LOCAL_SETUP_FA.md` (بخش ۶). قبلش حتماً `npm ci`، Postgres و `npm run db:migrate`.

| حساب | نقش | URL ورود | دسترسی |
|------|-----|----------|--------|
| `admin@portraitads.test` | admin | `/panel/login` | همهٔ ماژول‌های روشن پنل |
| `staff-support@portraitads.test` | staff | `/panel/login` | تیکت / پشتیبانی (طبق نقش دپارتمان) |
| `customer@portraitads.test` | customer | `/login` | `/panel/account`، فروشگاه |
| `customer-sub@portraitads.test` | customer + اشتراک | `/login` | همان + اشتراک فعال «[دادهٔ تست]» |

رمز: در `.local/test-credentials.md` — فقط اگر این دستور موفق بود:

```powershell
node --env-file=.env db/scripts/create-test-accounts.mjs
```

(`PORTRAIT_ALLOW_TEST_SEED=1` و نام دیتابیس `*_test` در `DATABASE_URL`)

برای منوی کامل `/panel/account` در `/panel/modules` این ماژول‌ها را روشن کنید: `customer_portal` (الزامی)، و در صورت نیاز `store`، `wallet`، `tickets`، `request_engine`. خروج: دکمهٔ **خروج از حساب** پایین سایدبار.