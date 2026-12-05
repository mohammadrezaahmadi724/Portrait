import { count, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopOrders,
  shopSubscriptions,
  shopWallets,
  supportTickets,
} from "../../db/schema";

export async function loadCustomerAccountSummary(userId: string) {
  const db = getDb();
  if (!db) {
    return {
      walletRial: null as bigint | null,
      orderCount: 0,
      openTicketCount: 0,
      activeSubscriptionCount: 0,
    };
  }

  const [wallet] = await db
    .select({ balanceRial: shopWallets.balanceRial })
    .from(shopWallets)
    .where(eq(shopWallets.userId, userId))
    .limit(1);

  const [orderRow] = await db
    .select({ c: count() })
    .from(shopOrders)
    .where(eq(shopOrders.userId, userId));

  const [ticketRow] = await db
    .select({ c: count() })
    .from(supportTickets)
    .where(eq(supportTickets.userId, userId));

  const [subRow] = await db
    .select({ c: count() })
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.userId, userId));

  return {
    walletRial: wallet?.balanceRial ?? null,
    orderCount: Number(orderRow?.c ?? 0),
    openTicketCount: Number(ticketRow?.c ?? 0),
    activeSubscriptionCount: Number(subRow?.c ?? 0),
  };
}