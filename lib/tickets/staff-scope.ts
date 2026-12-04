import { eq, inArray } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  supportTickets,
  ticketDepartmentStaff,
  ticketDepartmentRoles,
} from "../../db/schema";

export async function listTicketsForStaffUser(userId: string, role: string) {
  const db = getDb();
  if (!db) return [];
  if (role === "admin") {
    return db.select().from(supportTickets).limit(100);
  }
  const deptIds = await db
    .select({ departmentId: ticketDepartmentStaff.departmentId })
    .from(ticketDepartmentStaff)
    .where(eq(ticketDepartmentStaff.userId, userId));
  const ids = deptIds.map((d) => d.departmentId);
  if (ids.length === 0) {
    return [];
  }
  return db
    .select()
    .from(supportTickets)
    .where(inArray(supportTickets.departmentId, ids))
    .limit(100);
}

export async function staffRoleAllowedForDepartment(
  departmentId: string,
  role: string
): Promise<boolean> {
  if (role === "admin") return true;
  const db = getDb();
  if (!db) return false;
  const rows = await db
    .select()
    .from(ticketDepartmentRoles)
    .where(eq(ticketDepartmentRoles.departmentId, departmentId));
  return rows.some((r) => r.role === role);
}