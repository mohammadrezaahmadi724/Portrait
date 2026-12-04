import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";

/** Server load: no synthetic metrics; placeholder until measured. */
export const ipRateLimits = pgTable("ip_rate_limits", {
  bucketKey: text("bucket_key").primaryKey(),
  count: integer("count").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const serverLoadSnapshots = pgTable("server_load_snapshots", {
  id: text("id").primaryKey().default("current"),
  status: text("status").notNull().default("not_measured_yet"),
  note: text("note"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});