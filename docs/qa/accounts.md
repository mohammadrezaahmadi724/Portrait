# حساب‌های تست (DB تست محلی)

> رمزها در repo نیستند. پس از اجرای اسکریپت ساخت حساب (شاخه ۴۵)، رمزها در `.local/test-credentials.md` روی همان ماشین ذخیره می‌شوند.

| حساب | نقش | URL ورود | دسترسی |
|------|-----|----------|--------|
| `admin@portraitads.test` | admin | `/panel/login` | همهٔ ماژول‌های روشن پنل |
| `staff-support@portraitads.test` | staff | `/panel/login` | تیکت / پشتیبانی (طبق نقش دپارتمان) |
| `customer@portraitads.test` | customer | `/login` | `/panel/account`، فروشگاه |
| `customer-sub@portraitads.test` | customer + اشتراک | `/login` | همان + اشتراک فعال «[دادهٔ تست]» |

رمز: در `.local/test-credentials.md` روی سیستم توسعه.