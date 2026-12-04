import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  bigint,
  integer,
  timestamp,
  jsonb,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { shopPlans, shopProducts } from "./store";

export const shopOrders = pgTable("shop_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  source: text("source").notNull(),
  status: text("status").notNull().default("draft"),
  currency: text("currency").notNull().default("IRR"),
  totalAmount: bigint("total_amount", { mode: "bigint" }).notNull().default(sql`0`),
  idempotencyKey: text("idempotency_key"),
  partnerId: uuid("partner_id"),
  partnerExternalId: text("partner_external_id"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  partnerExt: uniqueIndex("shop_orders_partner_ext").on(t.partnerId, t.partnerExternalId),
  idemSource: uniqueIndex("shop_orders_idem_source").on(
    t.source,
    t.partnerId,
    t.idempotencyKey
  ),
}));

export const shopOrderItems = pgTable("shop_order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => shopOrders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => shopProducts.id),
  planId: uuid("plan_id").references(() => shopPlans.id),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: bigint("unit_price", { mode: "bigint" }).notNull().default(sql`0`),
  lineTotal: bigint("line_total", { mode: "bigint" }).notNull().default(sql`0`),
  configJson: jsonb("config_json").notNull().default({}),
});

export const shopPayments = pgTable("shop_payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => shopOrders.id),
  gateway: text("gateway").notNull(),
  amount: bigint("amount", { mode: "bigint" }).notNull(),
  status: text("status").notNull().default("initiated"),
  authority: text("authority"),
  refId: text("ref_id"),
  idempotencyKey: text("idempotency_key"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  rawCallback: jsonb("raw_callback"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  payIdem: uniqueIndex("shop_payments_idempotency").on(t.idempotencyKey),
}));

export const shopWallets = pgTable(
  "shop_wallets",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id),
    balanceRial: bigint("balance_rial", { mode: "bigint" }).notNull().default(sql`0`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    balanceNonNegative: check(
      "shop_wallets_balance_non_negative",
      sql`${t.balanceRial} >= 0`
    ),
  })
);

export const shopWalletLedger = pgTable(
  "shop_wallet_ledger",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    amountRial: bigint("amount_rial", { mode: "bigint" }).notNull(),
    balanceAfter: bigint("balance_after", { mode: "bigint" }).notNull(),
    kind: text("kind").notNull(),
    referenceId: text("reference_id"),
    note: text("note"),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    kindRefUnique: uniqueIndex("shop_wallet_ledger_kind_ref").on(t.kind, t.referenceId),
  })
);

export const shopSubscriptions = pgTable("shop_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  productId: uuid("product_id")
    .notNull()
    .references(() => shopProducts.id),
  planId: uuid("plan_id").references(() => shopPlans.id),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});