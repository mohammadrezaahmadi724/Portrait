import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const messengerBots = pgTable("messenger_bots", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  encryptedToken: text("encrypted_token").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  webhookSecret: text("webhook_secret"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const channelPublishQueue = pgTable("channel_publish_queue", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  channelId: text("channel_id").notNull(),
  contentJson: jsonb("content_json").notNull().default({}),
  status: text("status").notNull().default("pending_admin"),
  approvedByUserId: uuid("approved_by_user_id"),
  send: boolean("send").notNull().default(false),
  log: text("log"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});