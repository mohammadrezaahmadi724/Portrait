CREATE TABLE "telegram_link_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "telegram_processed_updates" (
	"update_id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shop_admin_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_user_id" uuid NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text NOT NULL,
	"action" text NOT NULL,
	"before_json" jsonb,
	"after_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "shop_orders_idem_source";--> statement-breakpoint
ALTER TABLE "shop_user_entitlements" ADD COLUMN "source_order_item_id" uuid;--> statement-breakpoint
ALTER TABLE "shop_orders" ADD COLUMN "partner_key" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_orders" ADD COLUMN "pricing_usd_total" numeric(18, 4);--> statement-breakpoint
ALTER TABLE "shop_orders" ADD COLUMN "pricing_fx_rate_irr_per_usd" numeric(18, 4);--> statement-breakpoint
ALTER TABLE "shop_subscriptions" ADD COLUMN "source_order_item_id" uuid;--> statement-breakpoint
ALTER TABLE "template_activation_tokens" ADD COLUMN "token_ciphertext" text;--> statement-breakpoint
ALTER TABLE "template_activation_tokens" ADD COLUMN "plain_shown_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "telegram_link_codes" ADD CONSTRAINT "telegram_link_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_admin_audit" ADD CONSTRAINT "shop_admin_audit_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_user_entitlements" ADD CONSTRAINT "shop_user_entitlements_source_order_item_id_shop_order_items_id_fk" FOREIGN KEY ("source_order_item_id") REFERENCES "public"."shop_order_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_subscriptions" ADD CONSTRAINT "shop_subscriptions_source_order_item_id_shop_order_items_id_fk" FOREIGN KEY ("source_order_item_id") REFERENCES "public"."shop_order_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shop_user_entitlements_source_order_item" ON "shop_user_entitlements" USING btree ("source_order_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_orders_idem_source_partner_key" ON "shop_orders" USING btree ("source","partner_key","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_subscriptions_source_order_item" ON "shop_subscriptions" USING btree ("source_order_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "shop_fulfillments_order_item_id" ON "shop_fulfillments" USING btree ("order_item_id");