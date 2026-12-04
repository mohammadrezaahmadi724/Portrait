"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { ticketDepartments } from "../../../../db/schema";
import { requireStaffOrAdmin } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function createDepartment(formData: FormData) {
  if (!(await isModuleEnabled("tickets"))) throw new Error("module disabled");
  await requireStaffOrAdmin();
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("invalid");
  await db.insert(ticketDepartments).values({ name });
  revalidatePath("/panel/tickets");
}