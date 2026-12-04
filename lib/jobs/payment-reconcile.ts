import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { finalizeVerifiedPaymentInTx } from "../payments/service";
import { enqueueJob } from "../queue/internal-queue";

export const PAYMENT_RECONCILE_JOB = "payment_reconcile";

export async function runPaymentReconcile() {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const rows = await db
    .select({ payment: shopPayments, order: shopOrders })
    .from(shopPayments)
    .innerJoin(shopOrders, eq(shopOrders.id, shopPayments.orderId))
    .where(eq(shopPayments.status, "verified"))
    .limit(50);
  let fixed = 0;
  for (const row of rows) {
    if (
      row.order.status === "paid" ||
      row.order.status === "fulfillment" ||
      row.order.status === "completed"
    ) {
      continue;
    }
    await db.transaction(async (tx) => {
      const payment = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, row.payment.id))
        .limit(1);
      const p = payment[0];
      if (!p) return;
      const out = await finalizeVerifiedPaymentInTx(tx, p);
      if (out?.ok) fixed += 1;
    });
  }
  return { ok: true, message: `reconciled ${fixed}` };
}

export async function enqueuePaymentReconcileJob() {
  await enqueueJob(PAYMENT_RECONCILE_JOB, {});
}