"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { panelUserNotifications } from "../../../../db/schema";
import { guardCustomerPortalAction } from "../../../../lib/panel/customer-access";

export async function markNotificationsRead() {
  const user = await guardCustomerPortalAction("customer_portal");
  const db = getDb();
  if (!db) throw new Error("no db");
  await db
    .update(panelUserNotifications)
    .set({ read: true })
    .where(eq(panelUserNotifications.userId, user.id));
  revalidatePath("/panel/account/notifications");
}