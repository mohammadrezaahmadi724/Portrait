"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../../db/client";
import { cmsPages } from "../../../../../db/schema";
import { isSlugAllowed } from "../../../../../lib/cms/reserved-slugs";
import { getPanelUser } from "../../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

async function requireAdmin() {
  const user = await getPanelUser();
  if (!user || user.role !== "admin") {
    throw new Error("admin required");
  }
  return user;
}

export async function createCmsPage(formData: FormData) {
  if (!(await isModuleEnabled("cms_pages"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const user = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const bodyHtml = String(formData.get("bodyHtml") ?? "");
  if (!title || !isSlugAllowed(slug)) {
    throw new Error("invalid title or slug");
  }
  await db.insert(cmsPages).values({
    title,
    slug,
    bodyHtml,
    status: "draft",
    createdByUserId: user.id,
  });
  revalidatePath("/panel/cms/pages");
}

export async function updateCmsPage(formData: FormData) {
  if (!(await isModuleEnabled("cms_pages"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  await requireAdmin();
  const id = String(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const bodyHtml = String(formData.get("bodyHtml") ?? "");
  const sortOrder = Number(formData.get("sortOrder") ?? 0);
  if (!isSlugAllowed(slug)) {
    throw new Error("invalid slug");
  }
  await db
    .update(cmsPages)
    .set({ title, slug, bodyHtml, sortOrder, updatedAt: new Date() })
    .where(eq(cmsPages.id, id));
  revalidatePath("/panel/cms/pages");
}

export async function approveCmsPage(formData: FormData) {
  if (!(await isModuleEnabled("cms_pages"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const user = await requireAdmin();
  const id = String(formData.get("id"));
  await db
    .update(cmsPages)
    .set({
      status: "published",
      publishedAt: new Date(),
      approvedByUserId: user.id,
      updatedAt: new Date(),
    })
    .where(eq(cmsPages.id, id));
  revalidatePath("/panel/cms/pages");
}

export async function deleteCmsPage(formData: FormData) {
  if (!(await isModuleEnabled("cms_pages"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  await requireAdmin();
  const id = String(formData.get("id"));
  await db.delete(cmsPages).where(eq(cmsPages.id, id));
  revalidatePath("/panel/cms/pages");
}