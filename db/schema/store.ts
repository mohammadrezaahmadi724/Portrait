import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  bigint,
  timestamp,
  jsonb,
  numeric,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

/** One shop — category can be toggled via module_key / enabled */
export const shopCategories = pgTable("shop_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  introHtml: text("intro_html"),
  enabled: boolean("enabled").notNull().default(true),
  moduleKey: text("module_key").notNull().default("store"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopProducts = pgTable("shop_products", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => shopCategories.id),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary"),
  bodyHtml: text("body_html"),
  productType: text("product_type").notNull(),
  currency: text("currency").notNull().default("IRR"),
  priceAmount: bigint("price_amount", { mode: "bigint" }).notNull().default(sql`0`),
  priceUsdStored: numeric("price_usd_stored", { precision: 18, scale: 4 }),
  priceIrrComputed: bigint("price_irr_computed", { mode: "bigint" }),
  hasSupport: boolean("has_support").notNull().default(false),
  supportDurationDays: integer("support_duration_days"),
  digitalCapacity: integer("digital_capacity"),
  digitalSold: integer("digital_sold").notNull().default(0),
  imageUrl: text("image_url"),
  bestsellerRank: integer("bestseller_rank"),
  topicGroup: text("topic_group"),
  requiresSubscriptionProductId: uuid("requires_subscription_product_id"),
  freeForSubscriptionProductId: uuid("free_for_subscription_product_id"),
  enabled: boolean("enabled").notNull().default(true),
  marketplaceBasalamId: text("marketplace_basalam_id"),
  marketplaceTorobId: text("marketplace_torob_id"),
  marketplaceDigikalaId: text("marketplace_digikala_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopPlans = pgTable("shop_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => shopProducts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  durationDays: integer("duration_days"),
  accountDeliveryType: text("account_delivery_type").notNull().default("prebuilt"),
  priceAmount: bigint("price_amount", { mode: "bigint" }).notNull().default(sql`0`),
  priceUsdAmount: numeric("price_usd_amount", { precision: 18, scale: 4 }),
  currency: text("currency").notNull().default("IRR"),
  sortOrder: integer("sort_order").notNull().default(0),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopSchedules = pgTable("shop_schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  timezone: text("timezone").notNull().default("Asia/Tehran"),
  weeklyJson: jsonb("weekly_json").notNull().default({}),
  forcedClosed: boolean("forced_closed").notNull().default(false),
  scheduleClosedByWeekly: boolean("schedule_closed_by_weekly")
    .notNull()
    .default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopScheduleLog = pgTable("shop_schedule_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  event: text("event").notNull(),
  detail: text("detail"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});