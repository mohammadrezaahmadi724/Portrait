# Migration 0008 — `db/migrations/0008_sad_dexter_bennett.sql`

تولید: `npm run db:generate` در اجرای مأموریت ۲۴ (۲۰۲۵-۱۲-۰۵).

```sql
ALTER TABLE "shop_subscriptions" ADD COLUMN "current_period_start" timestamp with time zone;
ALTER TABLE "sms_outbox" ADD COLUMN "locked_until" timestamp with time zone;
ALTER TABLE "email_outbox" ADD COLUMN "locked_until" timestamp with time zone;
```

- `current_period_start`: شروع دورهٔ جاری اشتراک برای proration و `paidAmount` دوره.
- `locked_until`: lease پردازش outbox ایمیل/پیامک (وضعیت `sending`).

**اعمال روی DB واقعی در این مأموریت ممنوع بود** — فقط generate.