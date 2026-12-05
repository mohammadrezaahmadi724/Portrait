import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const smsTemplates = pgTable(
  "sms_templates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actionKey: text("action_key").notNull(),
    templateId: integer("template_id").notNull(),
    parameterMapJson: jsonb("parameter_map_json").notNull().default({}),
    enabled: text("enabled").notNull().default("true"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    actionUnique: uniqueIndex("sms_templates_action_key").on(t.actionKey),
  })
);

export const smsOutbox = pgTable(
  "sms_outbox",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actionKey: text("action_key").notNull(),
    mobile: text("mobile").notNull(),
    parametersJson: jsonb("parameters_json").notNull().default({}),
    dedupeKey: text("dedupe_key"),
    status: text("status").notNull().default("pending"),
    providerMessageId: text("provider_message_id"),
    providerStatus: text("provider_status"),
    lastError: text("last_error"),
    attempts: integer("attempts").notNull().default(0),
    runAfter: timestamp("run_after", { withTimezone: true }).notNull().defaultNow(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    dedupe: uniqueIndex("sms_outbox_dedupe_key").on(t.dedupeKey),
    statusIdx: index("sms_outbox_status_idx").on(t.status),
  })
);

export const smsOptOuts = pgTable(
  "sms_opt_outs",
  {
    mobile: text("mobile").primaryKey(),
    source: text("source").notNull(),
    consentedAt: timestamp("consented_at", { withTimezone: true }),
    optedOutAt: timestamp("opted_out_at", { withTimezone: true }).notNull().defaultNow(),
  }
);

export const smsCampaigns = pgTable("sms_campaigns", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  bodyTemplate: text("body_template").notNull(),
  status: text("status").notNull().default("draft"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});