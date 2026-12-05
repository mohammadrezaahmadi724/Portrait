# traceability (نمونه)

| قابلیت | منبع | وضعیت | شواهد |
|--------|------|--------|--------|
| زرین‌پال | DECISION_LOG | پیاده | `lib/payments/zarinpal-adapter.ts` |
| کیف پول | Acount analysis | پیاده | `lib/wallet/ledger.ts` |
| OTP ایمیل/SMS | M28 PM | PARTIAL | `lib/auth/otp/engine.ts` |
| captcha | M28 PM | DONE | `lib/captcha/altcha.ts` |
| فرم تماس | M28 PM | DONE | `contact_messages` schema |
| ربات تلگرام | reference | PARTIAL | `lib/telegram/process-update.ts:59` |
| بله orders | reference | 501 | `app/api/webhooks/bale/orders` |
| SpotPlayer | — | خاموش | `lib/spotplayer/interface.ts` |
| bاسلام/ترب | — | خاموش | `lib/marketplace/adapters.ts` |