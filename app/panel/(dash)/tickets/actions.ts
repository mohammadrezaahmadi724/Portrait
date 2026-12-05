"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import {
  supportTicketMessages,
  supportTickets,
  ticketDepartments,
} from "../../../../db/schema";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { notifyPanelUser } from "../../../../lib/notifications/in-app";

export async function createDepartment(formData: FormData) {
  if (!(await isModuleEnabled("tickets"))) throw new Error("module disabled");
  await requirePanelAction("reports");
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("invalid");
  await db.insert(ticketDepartments).values({ name });
  revalidatePath("/panel/tickets");
}

export async function replyStaffTicket(formData: FormData) {
  if (!(await isModuleEnabled("tickets"))) throw new Error("module disabled");
  const staff = await requirePanelAction("reports");
  const ticketId = String(formData.get("ticketId"));
  const body = String(formData.get("body") ?? "").trim().slice(0, 8000);
  if (!body) throw new Error("invalid");
  const db = getDb();
  if (!db) throw new Error("no db");
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(eq(supportTickets.id, ticketId))
    .limit(1);
  if (!ticket) throw new Error("not found");
  await db.transaction(async (tx) => {
    await tx.insert(supportTicketMessages).values({
      ticketId,
      authorUserId: staff.id,
      body,
    });
    await tx
      .update(supportTickets)
      .set({ status: "answered", updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));
    await notifyPanelUser({
      userId: ticket.userId,
      kind: "ticket_reply",
      title: "پاسخ تیکت",
      body: ticket.subject,
    });
  });
  revalidatePath("/panel/tickets");
  revalidatePath(`/panel/account/tickets/${ticketId}`);
}