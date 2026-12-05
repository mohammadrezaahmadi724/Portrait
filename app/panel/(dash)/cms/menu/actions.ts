"use server";

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../../../../../db/client";
import { shopAdminAudit, siteMenuItems, siteMenuRevisions } from "../../../../../db/schema";
import { isValidSiteMenuHref } from "../../../../../lib/site-menu/validate-link";
import { requireAdminUser } from "../../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export async function listMenuItemsForPanel() {
  if (!(await isModuleEnabled("site_menu"))) return [];
  const db = getDb();
  if (!db) return [];
  return db.select().from(siteMenuItems).orderBy(asc(siteMenuItems.sortOrder));
}

export async function saveMenuItemAction(formData: FormData) {
  if (!(await isModuleEnabled("site_menu"))) redirect("/panel/cms/menu?error=module");
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/cms/menu?error=db");

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const href = String(formData.get("href") ?? "").trim();
  const sortOrder = Number(formData.get("sortOrder") ?? 0) || 0;
  const published = formData.get("published") === "on";

  if (!title || !href || !isValidSiteMenuHref(href)) {
    redirect("/panel/cms/menu?error=validation");
  }

  await db.transaction(async (tx) => {
    if (id) {
      await tx
        .update(siteMenuItems)
        .set({ title, href, sortOrder, published, updatedAt: new Date() })
        .where(eq(siteMenuItems.id, id));
    } else {
      await tx.insert(siteMenuItems).values({
        title,
        href,
        sortOrder,
        itemType: "link",
        published,
      });
    }

    const rows = await tx.select().from(siteMenuItems).orderBy(asc(siteMenuItems.sortOrder));
    await tx.insert(siteMenuRevisions).values({
      snapshotJson: rows,
      authorUserId: admin.id,
    });
    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "site_menu",
      entityId: id || "new",
      action: id ? "update" : "create",
      beforeJson: {},
      afterJson: { title, href, sortOrder, published },
    });
  });

  revalidatePath("/panel/cms/menu");
  redirect("/panel/cms/menu?saved=1");
}

export async function deleteMenuItemAction(formData: FormData) {
  if (!(await isModuleEnabled("site_menu"))) redirect("/panel/cms/menu?error=module");
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/cms/menu?error=db");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/panel/cms/menu?error=validation");

  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(siteMenuItems).where(eq(siteMenuItems.id, id)).limit(1);
    await tx.delete(siteMenuItems).where(eq(siteMenuItems.id, id));
    const rows = await tx.select().from(siteMenuItems).orderBy(asc(siteMenuItems.sortOrder));
    await tx.insert(siteMenuRevisions).values({
      snapshotJson: rows,
      authorUserId: admin.id,
    });
    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "site_menu",
      entityId: id,
      action: "delete",
      beforeJson: before ?? {},
      afterJson: null,
    });
  });

  revalidatePath("/panel/cms/menu");
  redirect("/panel/cms/menu?saved=1");
}