import { asc, eq } from "drizzle-orm";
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

/** بازه‌های با periodEnd > now از سفارش اولیه و همهٔ renewalها */
export async function buildUpgradeProrationSegments(
  db: PortraitDb,
  sub: typeof shopSubscriptions.$inferSelect
): Promise<ProrationBillingSegment[]> {
  const now = new Date();

  const renewals = await db
    .select({
      orderItemId: shopSubscriptionRenewals.orderItemId,
      orderId: shopOrderItems.orderId,
      billingPeriodStart: shopSubscriptionRenewals.billingPeriodStart,
      billingPeriodEnd: shopSubscriptionRenewals.billingPeriodEnd,
    })
    .from(shopSubscriptionRenewals)
    .innerJoin(shopOrderItems, eq(shopOrderItems.id, shopSubscriptionRenewals.orderItemId))
    .where(eq(shopSubscriptionRenewals.subscriptionId, sub.id))
    .orderBy(asc(shopSubscriptionRenewals.billingPeriodStart));

  type Win = { periodStart: Date; periodEnd: Date; orderId: string | null };
  const windows: Win[] = [];

  const subStart = sub.startedAt ?? sub.currentPeriodStart ?? now;
  const firstRenewalStart = renewals[0]?.billingPeriodStart ?? null;
  const initialEnd = firstRenewalStart ?? sub.endsAt;

  if (initialEnd > now && initialEnd > subStart) {
    let orderId: string | null = null;
    if (sub.sourceOrderItemId) {
      const [item] = await db
        .select({ orderId: shopOrderItems.orderId })
        .from(shopOrderItems)
        .where(eq(shopOrderItems.id, sub.sourceOrderItemId))
        .limit(1);
      orderId = item?.orderId ?? null;
    }
    windows.push({ periodStart: subStart, periodEnd: initialEnd, orderId });
  }

  for (const r of renewals) {
    if (!r.billingPeriodStart || !r.billingPeriodEnd) continue;
    if (r.billingPeriodEnd <= now) continue;
    windows.push({
      periodStart: r.billingPeriodStart,
      periodEnd: r.billingPeriodEnd,
      orderId: r.orderId,
    });
  }

  windows.sort((a, b) => a.periodStart.getTime() - b.periodStart.getTime());

  const segments: ProrationBillingSegment[] = [];
  for (const w of windows) {
    if (w.periodEnd <= now) continue;
    const orderId = w.orderId;
    if (!orderId) continue;
    const paid = await verifiedPaymentAmountForOrder(db, orderId);
    if (paid == null) continue;
    segments.push({
      periodStart: w.periodStart,
      periodEnd: w.periodEnd,
      paidAmount: paid,
    });
  }

  return segments;
}