import { pgTable, uuid, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { shopOrders } from "./commerce";

export const serviceRequests = pgTable("service_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  requestType: text("request_type").notNull(),
  userId: uuid("user_id").references(() => users.id),
  contactEmail: text("contact_email"),
  title: text("title").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("submitted"),
  assignedStaffUserId: uuid("assigned_staff_user_id").references(() => users.id),
  convertedOrderId: uuid("converted_order_id").references(() => shopOrders.id),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});