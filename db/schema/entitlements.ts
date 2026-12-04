import {
  pgTable,
  uuid,
  text,
  integer,
  bigint,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { shopOrderItems } from "./commerce";
import { users } from "./auth";
import { shopPlans, shopProducts } from "./store";

export const shopEntitlementDefinitions = pgTable("shop_entitlement_definitions", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").references(() => shopProducts.id),
  planId: uuid("plan_id").references(() => shopPlans.id),
  label: text("label").notNull(),
  quotaTotal: integer("quota_total"),
  durationDays: integer("duration_days"),
  serviceLevel: text("service_level"),
  usageLimitJson: jsonb("usage_limit_json").notNull().default({}),
  priceAmount: bigint("price_amount", { mode: "bigint" }),
  accessScope: text("access_scope"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopUserEntitlements = pgTable(
  "shop_user_entitlements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    definitionId: uuid("definition_id")
      .notNull()
      .references(() => shopEntitlementDefinitions.id),
    sourceOrderItemId: uuid("source_order_item_id").references(
      () => shopOrderItems.id
    ),
    quotaRemaining: integer("quota_remaining"),
    validFrom: timestamp("valid_from", { withTimezone: true }).notNull().defaultNow(),
    validUntil: timestamp("valid_until", { withTimezone: true }),
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    sourceDefUnique: uniqueIndex("shop_user_entitlements_source_def").on(
      t.sourceOrderItemId,
      t.definitionId
    ),
  })
);

export const shopEntitlementUsage = pgTable("shop_entitlement_usage", {
  id: uuid("id").defaultRandom().primaryKey(),
  userEntitlementId: uuid("user_entitlement_id")
    .notNull()
    .references(() => shopUserEntitlements.id),
  delta: integer("delta").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});