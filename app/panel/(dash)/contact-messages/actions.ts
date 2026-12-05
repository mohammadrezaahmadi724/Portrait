"use server";

import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { contactMessages, shopAdminAudit } from "../../../../db/schema";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../lib/modules/registry";

const STATUSES = ["new", "read", "in_progress", "done", "archived"] as const;

export async function listContactMessages(input: {
  status?: string;
  q?: string;
  page?: number;
}) {
  if (!(await isModuleEnabled("contact_form"))) return { rows: [], total: 0 };
  const db = getDb();
  if (!db) return { rows: [], total: 0 };
  const page = Math.max(1, input.page ?? 1);
  const limit = 25;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (input.status && STATUSES.includes(input.status as (typeof STATUSES)[number])) {
    conditions.push(eq(contactMessages.status, input.status));
  }
  if (input.q?.trim()) {
    const q = `%${input.q.trim()}%`;
    conditions.push(
      or(
        ilike(contactMessages.name, q),
        ilike(contactMessages.subject, q),
        ilike(contactMessages.email, q),
        ilike(contactMessages.mobile, q)
      )
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(contactMessages)
    .where(where)
    .orderBy(desc(contactMessages.createdAt))
    .limit(limit)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessages)
    .where(where);

  return { rows, total: count ?? 0, page, limit };
}

export async function countNewContactMessages(): Promise<number> {
  if (!(await isModuleEnabled("contact_form"))) return 0;
  const db = getDb();
  if (!db) return 0;
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessages)
    .where(eq(contactMessages.status, "new"));
  return count ?? 0;
}

export async function updateContactMessageStatusAction(formData: FormData) {
  if (!(await isModuleEnabled("contact_form"))) redirect("/panel/contact-messages");
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/contact-messages?error=db");
  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  if (!id || !STATUSES.includes(status as (typeof STATUSES)[number])) {
    redirect("/panel/contact-messages?error=validation");
  }
  const [before] = await db.select().from(contactMessages).where(eq(contactMessages.id, id)).limit(1);
  await db
    .update(contactMessages)
    .set({ status, updatedAt: new Date() })
    .where(eq(contactMessages.id, id));
  await db.insert(shopAdminAudit).values({
    actorUserId: admin.id,
    entity: "contact_messages",
    entityId: id,
    action: "status",
    beforeJson: before ?? {},
    afterJson: { status },
  });
  revalidatePath("/panel/contact-messages");
  redirect("/panel/contact-messages");
}

export async function deleteContactMessageAction(formData: FormData) {
  if (!(await isModuleEnabled("contact_form"))) redirect("/panel/contact-messages");
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/contact-messages?error=db");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/panel/contact-messages?error=validation");
  const [before] = await db.select().from(contactMessages).where(eq(contactMessages.id, id)).limit(1);
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
  await db.insert(shopAdminAudit).values({
    actorUserId: admin.id,
    entity: "contact_messages",
    entityId: id,
    action: "delete",
    beforeJson: before ?? {},
    afterJson: null,
  });
  revalidatePath("/panel/contact-messages");
  redirect("/panel/contact-messages");
}