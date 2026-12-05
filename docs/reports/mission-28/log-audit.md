# ممیزی لاگ بدون secret

## Helper

| تابع | فایل:خط |
|------|---------|
| `safeErrorForLog` | `lib/log/safe-error-log.ts:1` |
| `logServerError` | `lib/log/safe-error-log.ts:15` |
| `logServerWarn` | `lib/log/safe-error-log.ts:19` |

## ماسک‌ها

ایمیل، `postgres://`، `smtp://`، Bearer، `+98…`، `09…`، توکن hex بلند.

## مصرف در کد

| محل | وضعیت |
|-----|--------|
| `app/error.tsx` | کلاینت — `safeErrorForLog` |
| `db/scripts/create-admin.mjs:31` | ایمیل ماسک‌شده |
| `lib/auth/login-rate-limit.ts:44` | فقط count سراسری، بدون ایمیل |

## last_error در صف و outbox

| محل | فایل:خط |
|-----|---------|
| `failJob` / `rescheduleJob` | `lib/queue/internal-queue.ts:145`, `:173` — `safeErrorForStorage` |
| SMS outbox | `lib/jobs/sms-process-outbox.ts:59`, `:68` |
| ایمیل outbox | `lib/email/process-outbox.ts:140` |

تست: `test/safe-error-log.test.mjs`