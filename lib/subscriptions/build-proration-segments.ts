import { desc, eq } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";
import {
  shopOrderItems,
  shopPayments,
  shopSubscriptionRenewals,
  shopSubscriptions,
} from "../../db/schema";
import type { ProrationBillingSegment } from "./upgrade-proration";

async function verifiedPaymentAmountForOrder(
  db: PortraitDb,
  orderId: string
): Promise<bigint | null> {
  const pays = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.orderId, orderId))
    .limit(5);
  const verified = pays.find((p) => p.status === "verified");
  return verified?.amount ?? null;
}

/** بازه‌های قابل‌محاسبه تا endsAt اشتراک، شامل دورهٔ پیش‌پرداخت‌شده */
export async function buildUpgradeProrationSegments(
  db: PortraitDb,
  sub: typeof shopSubscriptions.$inferSelect
): Promise<ProrationBillingSegment[]> {
  const periodStart = sub.currentPeriodStart ?? sub.startedAt;
  const periodEnd = sub.endsAt;
  const now = new Date();

  const renewals = await db
    .select({
      orderId: shopOrderItems.orderId,
      billingPeriodStart: shopSubscriptionRenewals.billingPeriodStart,
      billingPeriodEnd: shopSubscriptionRenewals.billingPeriodEnd,
    })
    .from(shopSubscriptionRenewals)
    .innerJoin(shopOrderItems, eq(shopOrderItems.id, shopSubscriptionRenewals.orderItemId))
    .where(eq(shopSubscriptionRenewals.subscriptionId, sub.id))
    .orderBy(desc(shopSubscriptionRenewals.createdAt));

  const segmentForWindow = async (start: Date, end: Date): Promise<ProrationBillingSegment | null> => {
    const renewal = renewals.find(
      (r) =>
        r.billingPeriodStart &&
        r.billingPeriodEnd &&
        r.billingPeriodStart.getTime() === start.getTime() &&
        r.billingPeriodEnd.getTime() === end.getTime()
    );
    let orderId = renewal?.orderId ?? null;
    if (!orderId && sub.sourceOrderItemId && start.getTime() === (sub.startedAt?.getTime() ?? 0)) {
      const [item] = await db
        .select({ orderId: shopOrderItems.orderId })
        .from(shopOrderItems)
        .where(eq(shopOrderItems.id, sub.sourceOrderItemId))
        .limit(1);
      orderId = item?.orderId ?? null;
    }
    if (!orderId) return null;
    const paid = await verifiedPaymentAmountForOrder(db, orderId);
    if (paid == null) return null;
    return { periodStart: start, periodEnd: end, paidAmount: paid };
  };

  const segments: ProrationBillingSegment[] = [];

  if (periodStart > now) {
    const priorEnd = periodStart;
    const priorStart = sub.startedAt ?? periodStart;
    const prior = await segmentForWindow(priorStart, priorEnd);
    if (prior) segments.push(prior);
  }

  const current = await segmentForWindow(periodStart, periodEnd);
  if (current) segments.push(current);

  return segments;
}