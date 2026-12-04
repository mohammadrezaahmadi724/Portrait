import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** status: pending | processing | done | failed */
export const internalQueueJobs = pgTable(
  "internal_queue_jobs",
  {
  id: uuid("id").defaultRandom().primaryKey(),
  jobType: text("job_type").notNull(),
  dedupeKey: text("dedupe_key"),
  payload: jsonb("payload").notNull().default({}),
  status: text("status").notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  lockedBy: text("locked_by"),
  runAfter: timestamp("run_after", { withTimezone: true })
    .notNull()
    .defaultNow(),
  lastError: text("last_error"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
},
(t) => ({
  dedupeUnique: uniqueIndex("internal_queue_jobs_dedupe").on(t.jobType, t.dedupeKey),
})
);

export const notificationOutbox = pgTable("notification_outbox", {
  id: uuid("id").defaultRandom().primaryKey(),
  channel: text("channel").notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject"),
  body: text("body").notNull(),
  status: text("status").notNull().default("queued"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const dailyReportRuns = pgTable("daily_report_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  reportDate: text("report_date").notNull(),
  scope: text("scope").notNull(),
  outputJson: jsonb("output_json").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});