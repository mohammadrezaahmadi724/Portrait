import {
  pgTable,
  uuid,
  text,
  numeric,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";
import { shopProducts } from "./store";

export const priceReferenceSources = pgTable("price_reference_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: text("label").notNull(),
  sourceUrl: text("source_url"),
  adapterKey: text("adapter_key").notNull().default("manual"),
  enabled: boolean("enabled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const usdExchangeRates = pgTable("usd_exchange_rates", {
  id: uuid("id").defaultRandom().primaryKey(),
  rateIrrPerUsd: numeric("rate_irr_per_usd", { precision: 18, scale: 2 }).notNull(),
  effectiveAt: timestamp("effective_at", { withTimezone: true }).notNull().defaultNow(),
  sourceNote: text("source_note"),
});

export const productPriceSourceLinks = pgTable("product_price_source_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => shopProducts.id, { onDelete: "cascade" }),
  sourceId: uuid("source_id")
    .notNull()
    .references(() => priceReferenceSources.id),
});