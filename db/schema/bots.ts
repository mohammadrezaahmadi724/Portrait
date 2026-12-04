import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  bigint,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const messengerBotUserLinks = pgTable(
  "messenger_bot_user_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    platform: text("platform").notNull(),
    externalUserId: text("external_user_id").notNull(),
    userId: uuid("user_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    platformUser: uniqueIndex("messenger_bot_user_links_platform_user").on(
      t.platform,
      t.externalUserId
    ),
  })
);

export const messengerBots = pgTable("messenger_bots", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  encryptedToken: text("encrypted_token").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  webhookSecret: text("webhook_secret"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const telegramProcessedUpdates = pgTable(
  "telegram_processed_updates",
  {
    updateId: bigint("update_id", { mode: "number" }).primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  }
);

export const telegramLinkCodes = pgTable(
  "telegram_link_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    codeHashUnique: uniqueIndex("telegram_link_codes_code_hash").on(t.codeHash),
    userIdx: index("telegram_link_codes_user_id_idx").on(t.userId),
  })
);

export const channelPublishQueue = pgTable("channel_publish_queue", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: text("platform").notNull(),
  channelId: text("channel_id").notNull(),
  contentJson: jsonb("content_json").notNull().default({}),
  status: text("status").notNull().default("pending"),
  approvedByUserId: uuid("approved_by_user_id"),
  send: boolean("send").notNull().default(false),
  log: text("log"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});