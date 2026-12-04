import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const cacheEntries = pgTable("cache_entries", {
  cacheKey: text("cache_key").primaryKey(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});