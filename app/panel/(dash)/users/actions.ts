"use server";

import { getDb } from "../../../../db/client";
import { users } from "../../../../db/schema";
import { hashPassword } from "../../../../lib/auth/password";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { revalidatePath } from "next/cache";

export async function createStaffUser(formData: FormData) {
  if (!(await isModuleEnabled("customers_staff"))) {
    throw new Error("module disabled");
  }
  const actor = await getPanelUser();
  if (!actor || actor.role !== "admin") {
    throw new Error("admin required");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "staff") as
    | "admin"
    | "staff"
    | "customer";
  const displayName = String(formData.get("displayName") ?? "").trim() || null;
  await db.insert(users).values({
    email,
    passwordHash: hashPassword(password),
    role,
    displayName,
  });
  revalidatePath("/panel/users");
}