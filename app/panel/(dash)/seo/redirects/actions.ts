"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../../db/client";
import { seoRedirects } from "../../../../../db/schema";
import { getPanelUser } from "../../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export async function createRedirect(formData: FormData) {
  if (!(await isModuleEnabled("seo_cms"))) {
    throw new Error("module disabled");
  }
  const user = await getPanelUser();
  if (!user || user.role !== "admin") {
    throw new Error("admin required");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const fromPath = String(formData.get("fromPath") ?? "").trim();
  const toUrl = String(formData.get("toUrl") ?? "").trim();
  const code = String(formData.get("code") ?? "301") as "301" | "302" | "303";
  await db.insert(seoRedirects).values({ fromPath, toUrl, code });
  revalidatePath("/panel/seo/redirects");
}

export async function deleteRedirect(formData: FormData) {
  if (!(await isModuleEnabled("seo_cms"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const id = String(formData.get("id"));
  await db.delete(seoRedirects).where(eq(seoRedirects.id, id));
  revalidatePath("/panel/seo/redirects");
}