# migration 0006 (generate only)

```sql
ALTER TABLE "partner_apps" ADD COLUMN "webhook_url" text;--> statement-breakpoint
ALTER TABLE "partner_apps" ADD COLUMN "webhook_secret_ciphertext" text;
```
