import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";

/** Feature modules; disabled = hidden from menu/routes/cron/queue handlers. */
export const portraitModules = pgTable("portrait_modules", {
  key: text("key").primaryKey(),
  label: text("label").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});