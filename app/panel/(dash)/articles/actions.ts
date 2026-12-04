"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { articles } from "../../../../db/schema";
import { isSlugAllowed } from "../../../../lib/cms/reserved-slugs";
import { getPanelUser } from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";

async function requireStaffOrAdmin() {
  const user = await getPanelUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new Error("forbidden");
  }
  return user;
}

export async function createArticle(formData: FormData) {
  if (!(await isModuleEnabled("cms_articles"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const user = await requireStaffOrAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!title || !isSlugAllowed(slug)) {
    throw new Error("invalid");
  }
  await db.insert(articles).values({
    title,
    slug,
    status: "draft",
    authorUserId: user.id,
  });
  revalidatePath("/panel/articles");
}

export async function setArticleStatus(formData: FormData) {
  if (!(await isModuleEnabled("cms_articles"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const user = await getPanelUser();
  if (!user || user.role !== "admin") {
    throw new Error("admin required for publish");
  }
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const allowed = [
    "draft",
    "pending_approval",
    "published",
    "rewrite_pending_approval",
  ];
  if (!allowed.includes(status)) {
    throw new Error("bad status");
  }
  const patch: Record<string, unknown> = {
    status,
    updatedAt: new Date(),
  };
  if (status === "published") {
    patch.publishedAt = new Date();
    patch.approvedByUserId = user.id;
  }
  await db.update(articles).set(patch).where(eq(articles.id, id));
  revalidatePath("/panel/articles");
}

export async function deleteArticle(formData: FormData) {
  if (!(await isModuleEnabled("cms_articles"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  await requireStaffOrAdmin();
  const id = String(formData.get("id"));
  await db.delete(articles).where(eq(articles.id, id));
  revalidatePath("/panel/articles");
}