"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { articles } from "../../../../db/schema";
import { isSlugAllowed } from "../../../../lib/cms/reserved-slugs";
import {
  getPanelUser,
  requireStaffOrAdmin,
} from "../../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../../lib/modules/registry";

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
  const bodyHtml = String(formData.get("bodyHtml") ?? "");
  if (!title || !isSlugAllowed(slug)) {
    throw new Error("invalid");
  }
  await db.insert(articles).values({
    title,
    slug,
    bodyHtml,
    status: "draft",
    authorUserId: user.id,
  });
  revalidatePath("/panel/articles");
}

export async function updateArticle(formData: FormData) {
  if (!(await isModuleEnabled("cms_articles"))) {
    throw new Error("module disabled");
  }
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL not configured");
  }
  const user = await requireStaffOrAdmin();
  const id = String(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const bodyHtml = String(formData.get("bodyHtml") ?? "");
  if (!isSlugAllowed(slug)) {
    throw new Error("invalid slug");
  }
  const existing = await db
    .select()
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);
  const article = existing[0];
  if (!article) {
    throw new Error("not found");
  }
  if (user.role !== "admin") {
    if (article.authorUserId !== user.id) {
      throw new Error("forbidden");
    }
    if (
      article.status !== "draft" &&
      article.status !== "pending_approval"
    ) {
      throw new Error("forbidden");
    }
  }
  await db
    .update(articles)
    .set({ title, slug, bodyHtml, updatedAt: new Date() })
    .where(eq(articles.id, id));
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
  if (!user) {
    throw new Error("login required");
  }
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const existing = await db
    .select()
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);
  const article = existing[0];
  if (!article) {
    throw new Error("not found");
  }

  if (status === "pending_approval") {
    if (user.role !== "admin" && user.role !== "staff") {
      throw new Error("forbidden");
    }
    if (user.role === "staff") {
      if (article.authorUserId !== user.id) {
        throw new Error("forbidden");
      }
      if (article.status !== "draft") {
        throw new Error("only draft can be submitted");
      }
    }
  } else if (status === "published") {
    if (user.role !== "admin") {
      throw new Error("admin required for publish");
    }
  } else if (status === "draft") {
    if (user.role !== "admin") {
      throw new Error("admin required to revert to draft");
    }
  } else if (status === "rewrite_pending_approval") {
    if (user.role !== "admin") {
      throw new Error("admin required");
    }
  } else {
    throw new Error("status change not allowed");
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
  const user = await getPanelUser();
  if (!user) {
    throw new Error("login required");
  }
  const id = String(formData.get("id"));
  const existing = await db
    .select()
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);
  const article = existing[0];
  if (!article) {
    return;
  }
  if (article.status === "published") {
    if (user.role !== "admin") {
      throw new Error("admin required to delete published");
    }
  } else if (user.role === "admin") {
    // ok
  } else if (user.role === "staff") {
    if (article.authorUserId !== user.id) {
      throw new Error("forbidden");
    }
    if (
      article.status !== "draft" &&
      article.status !== "pending_approval"
    ) {
      throw new Error("forbidden");
    }
  } else {
    throw new Error("forbidden");
  }
  await db.delete(articles).where(eq(articles.id, id));
  revalidatePath("/panel/articles");
}