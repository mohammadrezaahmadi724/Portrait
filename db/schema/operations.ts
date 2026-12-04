import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** Server load: no synthetic metrics; placeholder until measured. */
export const serverLoadSnapshots = pgTable("server_load_snapshots", {
  id: text("id").primaryKey().default("current"),
  status: text("status").notNull().default("not_measured_yet"),
  note: text("note"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});