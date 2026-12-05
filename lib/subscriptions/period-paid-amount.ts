import { and, desc, eq } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";
import {
  shopOrderItems,
  shopOrders,
  shopPayments,
  shopSubscriptionRenewals,
  shopSubscriptions,
} from "../../db/schema";

/** مبلغ verified پرداخت دورهٔ جاری اشتراک */
export async function subscriptionCurrentPeriodPaidAmount(
  db: PortraitDb,
  subscriptionId: string
): Promise<bigint | null> {
  const [sub] = await db
    .select()
    .from(shopSubscriptions)
    .where(eq(shopSubscriptions.id, subscriptionId))
    .limit(1);
  if (!sub) return null;

  const periodStart = sub.currentPeriodStart ?? sub.startedAt;

  const renewals = await db
    .select({
      orderId: shopOrderItems.orderId,
      billingPeriodStart: shopSubscriptionRenewals.billingPeriodStart,
    })
    .from(shopSubscriptionRenewals)
    .innerJoin(shopOrderItems, eq(shopOrderItems.id, shopSubscriptionRenewals.orderItemId))
    .where(eq(shopSubscriptionRenewals.subscriptionId, subscriptionId))
    .orderBy(desc(shopSubscriptionRenewals.createdAt));

  const renewalForPeriod = renewals.find(
    (r) =>
      r.billingPeriodStart &&
      r.billingPeriodStart.getTime() === periodStart.getTime()
  );
  let orderId: string | null = renewalForPeriod?.orderId ?? null;

  if (!orderId) {
    const legacy = renewals.find((r) => r.billingPeriodStart == null);
    if (legacy && renewals.length === 1) {
      orderId = legacy.orderId ?? null;
    }
  }

  if (!orderId && sub.sourceOrderItemId) {
    const [item] = await db
      .select({ orderId: shopOrderItems.orderId })
      .from(shopOrderItems)
      .where(eq(shopOrderItems.id, sub.sourceOrderItemId))
      .limit(1);
    orderId = item?.orderId ?? null;
  }
  if (!orderId) return null;

  const pays = await db
    .select()
    .from(shopPayments)
    .where(and(eq(shopPayments.orderId, orderId), eq(shopPayments.status, "verified")))
    .limit(1);
  return pays[0]?.amount ?? null;
}