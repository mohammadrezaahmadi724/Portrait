# migration 0003

فایل تولیدشده: `db/migrations/0003_smooth_bucky.sql`

## پیشنهاد backfill (قبل از ایندکس‌های unique در صورت نیاز)

```sql
UPDATE shop_orders SET partner_key = partner_id::text WHERE partner_id IS NOT NULL AND partner_key = '';
```

## SQL کامل

```sql
CREATE TABLE "shop_subscription_renewals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_item_id" uuid NOT NULL,
	"subscription_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "shop_user_entitlements_source_order_item";--> statement-breakpoint
ALTER TABLE "channel_publish_queue" ALTER COLUMN "status" SET DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "internal_queue_jobs" ADD COLUMN "dedupe_key" text;--> statement-breakpoint
ALTER TABLE "shop_plans" ADD COLUMN "price_usd_amount" numeric(18, 4);--> statement-breakpoint
ALTER TABLE "shop_payments" ADD COLUMN "last_error" text;--> statement-breakpoint
ALTER TABLE "shop_subscription_renewals" ADD CONSTRAINT "shop_subscription_renewals_order_item_id_shop_order_items_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."shop_order_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_subscription_renewals" ADD CONSTRAINT "shop_subscription_renewals_subscription_id_shop_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."shop_subscriptions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shop_subscription_renewals_order_item" ON "shop_subscription_renewals" USING btree ("order_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "internal_queue_jobs_dedupe" ON "internal_queue_jobs" USING btree ("job_type","dedupe_key");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_user_entitlements_source_def" ON "shop_user_entitlements" USING btree ("source_order_item_id","definition_id");--> statement-breakpoint
CREATE UNIQUE INDEX "template_activation_tokens_order_item_id" ON "template_activation_tokens" USING btree ("order_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "telegram_link_codes_code_hash" ON "telegram_link_codes" USING btree ("code_hash");--> statement-breakpoint
CREATE INDEX "telegram_link_codes_user_id_idx" ON "telegram_link_codes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "shop_admin_audit_entity_idx" ON "shop_admin_audit" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "shop_admin_audit_created_idx" ON "shop_admin_audit" USING btree ("created_at");
```

## وضعیت 0002

نیازمند بررسی — اگر `0002` روی DB هدف اجرا نشده، backfill `partner_key` را قبل از اعمال ایندکس‌های unique مرتبط با سفارش اجرا کنید.
