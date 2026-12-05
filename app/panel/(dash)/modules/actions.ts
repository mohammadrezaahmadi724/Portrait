"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { portraitModules } from "../../../../db/schema";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { ensureModuleRows } from "../../../../lib/modules/registry";

export async function toggleModule(formData: FormData) {
  const user = await getPanelUser();
  if (!user || user.role !== "admin") {
    throw new Error("admin required");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  await ensureModuleRows();
  const key = String(formData.get("key"));
  const enabled = String(formData.get("enabled")) === "true";
  if ((key === "auth_temp" || key === "customers_staff") && !enabled) {
    throw new Error(`${key} cannot be disabled`);
  }
  await db
    .update(portraitModules)
    .set({ enabled, updatedAt: new Date() })
    .where(eq(portraitModules.key, key));
  revalidatePath("/panel/modules");
}