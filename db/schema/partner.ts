import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const partnerApps = pgTable("partner_apps", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  tokenHash: text("token_hash").notNull(),
  rateLimitPerMinute: integer("rate_limit_per_minute").notNull().default(60),
  enabled: boolean("enabled").notNull().default(true),
  webhookUrl: text("webhook_url"),
  webhookSecretCiphertext: text("webhook_secret_ciphertext"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const partnerRateEvents = pgTable(
  "partner_rate_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partnerApps.id, { onDelete: "cascade" }),
    bucketMinute: text("bucket_minute").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => ({
    partnerBucket: uniqueIndex("partner_rate_events_partner_bucket").on(
      t.partnerId,
      t.bucketMinute
    ),
  })
);