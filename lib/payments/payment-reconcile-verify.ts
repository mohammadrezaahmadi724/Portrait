import { and, eq, gt, inArray, lt } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopPayments } from "../../db/schema";
import {
  zarinpalReconcileMaxAgeHours,
  zarinpalReconcileMinAgeMinutes,
} from "./zarinpal-env";
import { ZARINPAL_OPEN_PAYMENT_STATUSES } from "./zarinpal-open-statuses";
import { reconcilePaymentRows } from "./reconcile-payment-rows";

export function zarinpalReconcileCandidateStatuses() {
  return [...ZARINPAL_OPEN_PAYMENT_STATUSES];
}

export async function reconcilePendingZarinpalPayments(limit = 50) {
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db", fixed: 0 };
  const minAge = zarinpalReconcileMinAgeMinutes();
  if (minAge == null) {
    return {
      ok: true as const,
      message: "ZARINPAL_RECONCILE_MIN_AGE_MINUTES not set; skipped",
      fixed: 0,
    };
  }
  const cutoff = new Date(Date.now() - minAge * 60_000);
  const maxAgeH = zarinpalReconcileMaxAgeHours();
  const youngest = maxAgeH != null ? new Date(Date.now() - maxAgeH * 3600_000) : null;
  const whereParts = [
    eq(shopPayments.gateway, "zarinpal"),
    inArray(shopPayments.status, zarinpalReconcileCandidateStatuses()),
    lt(shopPayments.createdAt, cutoff),
  ];
  if (youngest) whereParts.push(gt(shopPayments.createdAt, youngest));
  const rows = await db
    .select()
    .from(shopPayments)
    .where(and(...whereParts))
    .limit(limit);
  return reconcilePaymentRows(db, rows, limit, minAge);
}

export { paymentAgeMinutes } from "./zarinpal-verify-codes";
export { reconcilePaymentRows } from "./reconcile-payment-rows";