import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const redirectCodeEnum = pgEnum("redirect_code", ["301", "302", "303"]);

/** Admin-only redirect rules; not wired to public site middleware in this mission. */
export const seoRedirects = pgTable("seo_redirects", {
  id: uuid("id").defaultRandom().primaryKey(),
  fromPath: text("from_path").notNull(),
  toUrl: text("to_url").notNull(),
  code: redirectCodeEnum("code").notNull().default("301"),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const cmsSitemapEntries = pgTable("cms_sitemap_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  path: text("path").notNull(),
  lastmod: timestamp("lastmod", { withTimezone: true }),
  priority: integer("priority"),
  changefreq: text("changefreq"),
  sourceType: text("source_type").notNull(),
  sourceId: uuid("source_id").notNull(),
});