"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { supportTicketMessages, supportTickets } from "../../../../db/schema";
import { guardCustomerPortalAction } from "../../../../lib/panel/customer-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function replyCustomerTicket(formData: FormData) {
  if (!(await isModuleEnabled("tickets"))) throw new Error("module disabled");
  const user = await guardCustomerPortalAction("tickets");
  const ticketId = String(formData.get("ticketId"));
  const body = String(formData.get("body") ?? "").trim().slice(0, 8000);
  if (!body) throw new Error("invalid");
  const db = getDb();
  if (!db) throw new Error("no db");
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(and(eq(supportTickets.id, ticketId), eq(supportTickets.userId, user.id)))
    .limit(1);
  if (!ticket) throw new Error("not found");
  await db.insert(supportTicketMessages).values({
    ticketId,
    authorUserId: user.id,
    body,
  });
  await db
    .update(supportTickets)
    .set({ updatedAt: new Date() })
    .where(eq(supportTickets.id, ticketId));
  revalidatePath(`/panel/account/tickets/${ticketId}`);
}