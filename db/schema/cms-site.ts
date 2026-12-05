import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  uniqueIndex,
  integer,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const cmsSitePages = pgTable(
  "cms_site_pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    urlPath: text("url_path").notNull(),
    title: text("title").notNull(),
    status: text("status").notNull().default("draft"),
    locale: text("locale").notNull().default("fa"),
    dir: text("dir").notNull().default("rtl"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    canonicalUrl: text("canonical_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    urlUnique: uniqueIndex("cms_site_pages_url").on(t.urlPath),
  })
);

export const cmsSiteSections = pgTable("cms_site_sections", {
  id: uuid("id").defaultRandom().primaryKey(),
  pageId: uuid("page_id")
    .notNull()
    .references(() => cmsSitePages.id, { onDelete: "cascade" }),
  sectionType: text("section_type").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  data: jsonb("data").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cmsSiteRevisions = pgTable("cms_site_revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  pageId: uuid("page_id")
    .notNull()
    .references(() => cmsSitePages.id, { onDelete: "cascade" }),
  snapshotJson: jsonb("snapshot_json").notNull(),
  authorUserId: uuid("author_user_id").references(() => users.id),
  approvedByUserId: uuid("approved_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});