import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const authOtpCodes = pgTable(
  "auth_otp_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id),
    destination: text("destination").notNull(),
    channel: text("channel").notNull(),
    purpose: text("purpose").notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    attemptCount: integer("attempt_count").notNull().default(0),
    resendAfter: timestamp("resend_after", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    destPurposeIdx: index("auth_otp_dest_purpose_idx").on(t.destination, t.purpose),
  })
);

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    mobile: text("mobile"),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: text("status").notNull().default("new"),
    ipMasked: text("ip_masked"),
    userAgentShort: text("user_agent_short"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    statusIdx: index("contact_messages_status_idx").on(t.status),
  })
);

export const cspViolationReports = pgTable("csp_violation_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  documentUri: text("document_uri"),
  violatedDirective: text("violated_directive"),
  blockedUri: text("blocked_uri"),
  summaryJson: jsonb("summary_json"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cmsProjectCategories = pgTable(
  "cms_project_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    breadcrumbLabel: text("breadcrumb_label"),
    published: boolean("published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    slugUq: uniqueIndex("cms_project_categories_slug").on(t.slug),
  })
);

export const cmsProjects = pgTable(
  "cms_projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id").references(() => cmsProjectCategories.id),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary"),
    bodyHtml: text("body_html"),
    imageUrl: text("image_url"),
    status: text("status").notNull().default("active"),
    published: boolean("published").notNull().default(false),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    slugUq: uniqueIndex("cms_projects_slug").on(t.slug),
  })
);