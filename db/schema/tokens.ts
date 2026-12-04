import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { shopOrderItems } from "./commerce";

export const userApiTokenRequests = pgTable("user_api_token_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  status: text("status").notNull().default("pending"),
  capabilitiesJson: jsonb("capabilities_json").notNull().default({}),
  tokenHash: text("token_hash"),
  approvedByUserId: uuid("approved_by_user_id").references(() => users.id),
  shownOnceAt: timestamp("shown_once_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const templateActivationTokens = pgTable(
  "template_activation_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderItemId: uuid("order_item_id")
      .notNull()
      .references(() => shopOrderItems.id),
    templateProductId: uuid("template_product_id").notNull(),
    domain: text("domain").notNull(),
    tokenHash: text("token_hash").notNull(),
    tokenCiphertext: text("token_ciphertext"),
    plainShownAt: timestamp("plain_shown_at", { withTimezone: true }),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    orderItemUnique: uniqueIndex("template_activation_tokens_order_item_id").on(
      t.orderItemId
    ),
  })
);

export const spotplayerLicenses = pgTable("spotplayer_licenses", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderItemId: uuid("order_item_id").references(() => shopOrderItems.id),
  courseProductId: uuid("course_product_id"),
  externalRef: text("external_ref"),
  status: text("status").notNull().default("pending"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});