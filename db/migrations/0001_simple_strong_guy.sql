CREATE TABLE "ip_rate_limits" (
	"bucket_key" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messenger_bot_user_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform" text NOT NULL,
	"external_user_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "shop_orders_idempotency";--> statement-breakpoint
CREATE UNIQUE INDEX "messenger_bot_user_links_platform_user" ON "messenger_bot_user_links" USING btree ("platform","external_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_orders_idem_source" ON "shop_orders" USING btree ("source","partner_id","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_wallet_ledger_kind_ref" ON "shop_wallet_ledger" USING btree ("kind","reference_id");--> statement-breakpoint
CREATE UNIQUE INDEX "partner_rate_events_partner_bucket" ON "partner_rate_events" USING btree ("partner_id","bucket_minute");--> statement-breakpoint
ALTER TABLE "shop_wallets" ADD CONSTRAINT "shop_wallets_balance_non_negative" CHECK ("shop_wallets"."balance_rial" >= 0);