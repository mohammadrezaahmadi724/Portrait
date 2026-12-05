# summary.md — مأموریت ۲۱

| # | وضعیت | فایل:خط | یادداشت |
|---|--------|---------|---------|
| 1 authority منقضی + verify | DONE | `lib/payments/zarinpal-open-statuses.ts`؛ `service.ts` 16–22؛ `payment-reconcile-verify.ts` 25–32؛ `website-checkout.ts` 173–202 | `expired` در callback/reconcile؛ TTL خالی = بدون expire |
| 2 Reverse واقعی | PARTIAL | `zarinpal-adapter.ts` reverse.json؛ `zarinpal-reverse.ts` 1–69 | API + audit + confirmToken؛ **بدون UI ادمین** در پنل |
| 3 rate limit بدون TRUST_PROXY | DONE | `ip-bucket.ts` checkScopedRateLimit؛ `template-activation/verify/route.ts`؛ `requests/.../actions.ts` | session/توکن/کاربر |
| 4 Chrome منو + active | PARTIAL | `mobile-nav-script.tsx` 4–15؛ `nav-inactive.ts` 1–14؛ `account-portrait.css` 24–35 | منو مثل main.js؛ اسکرین‌شات STOPPED |
| 5 ادمین فروشگاه + نقش | PARTIAL | `admin-audit.ts` tx؛ `store/actions.ts`؛ `require-panel-action.ts` | canPanelAction در store/queue/tickets؛ entitlement/download **فرم ویرایش کامل نیست** |
| 6 صف + گزارش + audit CSV | PARTIAL | `queue/page.tsx` replay؛ `reports/page.tsx` جدول؛ `audit/page.tsx`؛ `audit-export/route.ts` | replay در tx؛ CSV BOM؛ **export سفارش‌ها نیست** |
| 7 اعلان + تیکت | PARTIAL | `service.ts` notify پرداخت؛ `tickets/actions.ts` replyStaff؛ `account/tickets/*` | لیست اعلان + خوانده‌شده؛ **تحویل → notify نیست** |
| 8 Partner API | PARTIAL | `api/v1/orders/[id]/route.ts` UUID؛ `webhook-outbound.ts`؛ `deliver-webhook.ts` | enqueue در fulfill؛ **بدون URL/secret شریک در schema** → deliver در process-queue نیست |
| 9 صف اپراتور | PARTIAL | `fulfillment/page.tsx`؛ `fulfillment/actions.ts` 11–44 | claim اتمیک؛ **delivered/failed و انواع محصول کامل نیست** |
| 10 تحویل امن | FAIL | `secure-delivery/field-crypto.ts` | رمز AES بدون route یک‌باره و بدون اتصال UI |
| 11 جریان حساب AI | FAIL | `store/actions.ts` 132–135 نوع تحویل | checkout plan؛ **بدون صف اپراتور کامل** |
| 12 باز/بسته + FX | PARTIAL | `shop-weekly-tehran.ts`؛ `ensure-recurring.ts` 26؛ `shop-queue-handlers.ts` 40–83 | job هفتگی تهران؛ **صف تأیید نرخ مرجع adapter خاموش** |
| 13–17 sms.ir | PARTIAL | `sms-ir-client.ts`؛ `panel/(dash)/sms/*`؛ `db/schema/sms.ts` | verify + outbox + UI نگاشت؛ **bulk/marketing campaign workflow ناقص**؛ OTP login خاموش |
| 18–19 ایمیل مارکتینگ | PARTIAL | `email-marketing.ts` schema؛ `smtp-adapter.ts` | interface خاموش؛ **مشترک/کمپین/UI/unsubscribe endpoint نیست** |
| 20 تست + smoke | DONE | `test/*.test.mjs` 13/13؛ `smoke-http.mjs` + `hash-baseline.json`؛ `tests.md` | دستور `node --test test/*.test.mjs` |

## tsc

۱۴ خطا در ۷ route قفل — `tsc.txt`

## هش‌ها

۱۹ مسیر مطابق baseline — `hashes.md` (سه هش قفل بدون انحراف)

## نیازمند تصمیم

- ورود OTP پیامکی (`sms_login_otp`)
- پکیج ایمیل (nodemailer یا جایگزین)
- bounce ایمیل
- proration / کوپن / sitemap (از مأموریت‌های قبل)

## توقف‌ها

- اسکرین‌شات واقعی و Network (`screenshots.md` STOPPED)
- Partner webhook تحویل end-to-end (فیلد webhook در `partner_apps` نیست)
- UI ادمین reverse زرین‌پال
- کمپین SMS/email approved→sent کامل