import { pgTable, uuid, text, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { shopOrderItems } from "./commerce";

export const shopFulfillments = pgTable(
  "shop_fulfillments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderItemId: uuid("order_item_id")
      .notNull()
      .references(() => shopOrderItems.id, { onDelete: "cascade" }),
    mode: text("mode").notNull(),
    status: text("status").notNull().default("pending"),
    staffUserId: uuid("staff_user_id").references(() => users.id),
    buyerEmail: text("buyer_email"),
    payload: jsonb("payload").notNull().default({}),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    orderItemUnique: uniqueIndex("shop_fulfillments_order_item_id").on(t.orderItemId),
  })
);

export const shopDownloadAssets = pgTable("shop_download_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull(),
  storagePath: text("storage_path").notNull(),
  fileName: text("file_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shopDownloadLogs = pgTable("shop_download_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => shopDownloadAssets.id),
  ip: text("ip"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});