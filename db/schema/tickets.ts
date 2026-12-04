import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { shopOrderItems } from "./commerce";

export const ticketDepartments = pgTable("ticket_departments", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ticketDepartmentRoles = pgTable("ticket_department_roles", {
  departmentId: uuid("department_id")
    .notNull()
    .references(() => ticketDepartments.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
});

export const ticketDepartmentStaff = pgTable("ticket_department_staff", {
  departmentId: uuid("department_id")
    .notNull()
    .references(() => ticketDepartments.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
});

export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  departmentId: uuid("department_id")
    .notNull()
    .references(() => ticketDepartments.id),
  orderItemId: uuid("order_item_id").references(() => shopOrderItems.id),
  subject: text("subject").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const supportTicketMessages = pgTable("support_ticket_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  ticketId: uuid("ticket_id")
    .notNull()
    .references(() => supportTickets.id, { onDelete: "cascade" }),
  authorUserId: uuid("author_user_id").references(() => users.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});