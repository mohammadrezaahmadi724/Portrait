# migration 0004

## backfill (دستی در deploy)

```sql
UPDATE shop_orders SET partner_key = partner_id::text WHERE partner_id IS NOT NULL AND partner_key = '';
```

## drizzle generate

```sql
CREATE TABLE "panel_user_notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "panel_user_notifications" ADD CONSTRAINT "panel_user_notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
UPDATE shop_orders SET partner_key = partner_id::text WHERE partner_id IS NOT NULL AND partner_key = '';
```
