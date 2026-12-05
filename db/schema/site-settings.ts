import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  boolean,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const siteSettings = pgTable(
  "site_settings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    settingKey: text("setting_key").notNull(),
    settingValue: text("setting_value").notNull(),
    valueType: text("value_type").notNull().default("text"),
    published: boolean("published").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    keyUnique: uniqueIndex("site_settings_key").on(t.settingKey),
  })
);

export const siteSettingsRevisions = pgTable("site_settings_revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  snapshotJson: jsonb("snapshot_json").notNull(),
  authorUserId: uuid("author_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteMenuItems = pgTable(
  "site_menu_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentId: uuid("parent_id"),
    title: text("title").notNull(),
    href: text("href").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    itemType: text("item_type").notNull().default("link"),
    cardIcon: text("card_icon"),
    cardDescription: text("card_description"),
    published: boolean("published").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    parentIdx: index("site_menu_items_parent_idx").on(t.parentId),
    sortIdx: index("site_menu_items_sort_idx").on(t.sortOrder),
  })
);

export const siteMenuRevisions = pgTable("site_menu_revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  snapshotJson: jsonb("snapshot_json").notNull(),
  authorUserId: uuid("author_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});