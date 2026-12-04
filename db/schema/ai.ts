import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const aiModelSettings = pgTable("ai_model_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  providerKey: text("provider_key").notNull().default("aval_ai"),
  modelName: text("model_name").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  configJson: jsonb("config_json").notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const aiGenerationLogs = pgTable("ai_generation_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id"),
  purpose: text("purpose").notNull(),
  modelName: text("model_name"),
  status: text("status").notNull().default("skipped_provider_off"),
  tokensIn: integer("tokens_in"),
  tokensOut: integer("tokens_out"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const aiUsageLimits = pgTable("ai_usage_limits", {
  id: uuid("id").defaultRandom().primaryKey(),
  scope: text("scope").notNull(),
  dailyTokenLimit: integer("daily_token_limit"),
  monthlyTokenLimit: integer("monthly_token_limit"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});