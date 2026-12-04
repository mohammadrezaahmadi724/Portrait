import { and, eq } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import {
  channelPublishQueue,
  shopOrders,
  shopPayments,
  internalQueueJobs,
} from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { zarinpalGateway } from "./zarinpal-adapter";
import { POST_ORDER_PAID_JOB } from "../jobs/post-payment";

export async function recordPaymentInit(input: {
  orderId: string;
  gateway: string;
  amount: bigint;
  authority?: string;
  idempotencyKey?: string;
}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, input.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) throw new Error("order not found");
  if (input.amount !== order.totalAmount) {
    throw new Error("payment amount mismatch");
  }
  if (input.idempotencyKey) {
    const dup = await db
      .select()
      .from(shopPayments)
      .where(eq(shopPayments.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (dup[0]) return dup[0];
  }
  const [row] = await db
    .insert(shopPayments)
    .values({
      orderId: input.orderId,
      gateway: input.gateway,
      amount: input.amount,
      authority: input.authority,
      idempotencyKey: input.idempotencyKey,
      status: "initiated",
    })
    .returning();
  return row;
}

async function enqueuePostOrderPaidInTx(tx: PortraitDbTx, orderId: string) {
  await tx.insert(internalQueueJobs).values({
    jobType: POST_ORDER_PAID_JOB,
    payload: { orderId },
    status: "pending",
    runAfter: new Date(),
  });
}

async function markOrderPaidInTx(tx: PortraitDbTx, orderId: string) {
  const [updated] = await tx
    .update(shopOrders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(
      and(eq(shopOrders.id, orderId), eq(shopOrders.status, "pending_payment"))
    )
    .returning();
  return updated ?? null;
}

export async function finalizeVerifiedPaymentInTx(
  tx: PortraitDbTx,
  payment: typeof shopPayments.$inferSelect
) {
  if (payment.status === "verified") {
    const orderRows = await tx
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, payment.orderId))
      .limit(1);
    const order = orderRows[0];
    if (!order) {
      return { ok: false as const, status: 404, error: "order not found" };
    }
    if (order.status === "pending_payment") {
      await markOrderPaidInTx(tx, payment.orderId);
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
    } else if (
      order.status === "paid" ||
      order.status === "fulfillment" ||
      order.status === "completed"
    ) {
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
    } else if (order.status === "cancelled") {
      await tx
        .update(shopPayments)
        .set({
          status: "refund_required",
          rawCallback: { reconcile: "order_cancelled" },
        })
        .where(eq(shopPayments.id, payment.id));
      await tx.insert(channelPublishQueue).values({
        platform: "admin_outbox",
        channelId: "payment_reconcile",
        contentJson: {
          kind: "payment_after_cancel",
          orderId: payment.orderId,
          paymentId: payment.id,
        },
        send: false,
        log: "نیازمند بررسی — پرداخت پس از لغو سفارش",
      });
      return { ok: false as const, status: 409, error: "order cancelled" };
    }
    return {
      ok: true as const,
      duplicate: true,
      orderId: payment.orderId,
    };
  }
  return null;
}

export async function handleZarinpalCallback(input: {
  authority: string;
  statusParam?: string;
}) {
  if (!(await isModuleEnabled("payments"))) {
    return { ok: false, error: "module disabled", status: 403 };
  }
  const db = getDb();
  if (!db) return { ok: false, error: "no db", status: 503 };
  const payments = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.authority, input.authority))
    .limit(1);
  const payment = payments[0];
  if (!payment) return { ok: false, error: "payment not found", status: 404 };

  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order || payment.amount !== order.totalAmount) {
    return { ok: false, error: "amount mismatch", status: 400 };
  }

  if (payment.status === "verified") {
    const out = await db.transaction(async (tx) => {
      const again = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = again[0]!;
      const finalized = await finalizeVerifiedPaymentInTx(tx, p);
      if (finalized) return finalized;
      return {
        ok: true as const,
        duplicate: true,
        orderId: payment.orderId,
      };
    });
    return out;
  }

  if (input.statusParam === "NOK") {
    await db
      .update(shopPayments)
      .set({ status: "failed", rawCallback: { status: input.statusParam } })
      .where(
        and(eq(shopPayments.id, payment.id), eq(shopPayments.status, "initiated"))
      );
    return { ok: false, error: "cancelled", status: 400 };
  }

  const verify = await zarinpalGateway.verify({
    authority: input.authority,
    amount: payment.amount,
  });
  if (!verify.ok) {
    const verifyError = "error" in verify ? verify.error : "verify failed";
    await db
      .update(shopPayments)
      .set({ status: "failed", rawCallback: { error: verifyError } })
      .where(
        and(
          eq(shopPayments.id, payment.id),
          eq(shopPayments.status, "initiated")
        )
      );
    return { ok: false, error: verifyError, status: 400 };
  }

  const result = await db.transaction(async (tx) => {
    const [verified] = await tx
      .update(shopPayments)
      .set({
        status: "verified",
        refId: verify.refId,
        verifiedAt: new Date(),
        rawCallback: { refId: verify.refId },
      })
      .where(
        and(
          eq(shopPayments.id, payment.id),
          eq(shopPayments.status, "initiated")
        )
      )
      .returning();
    if (!verified) {
      const current = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = current[0];
      if (p?.status === "verified") {
        const finalized = await finalizeVerifiedPaymentInTx(tx, p);
        if (finalized?.ok) {
          return {
            ok: true as const,
            duplicate: true,
            orderId: payment.orderId,
            refId: p.refId ?? verify.refId,
          };
        }
      }
      return {
        ok: false as const,
        status: 409,
        error: "already processed",
      };
    }
    await markOrderPaidInTx(tx, payment.orderId);
    await enqueuePostOrderPaidInTx(tx, payment.orderId);
    return {
      ok: true as const,
      duplicate: false,
      orderId: payment.orderId,
      refId: verify.refId,
    };
  });

  return result;
}