import { and, eq, or } from "drizzle-orm";
import { getDb, type PortraitDbTx } from "../../db/client";
import {
  channelPublishQueue,
  shopOrders,
  shopPayments,
} from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { zarinpalVerifyDetailed } from "./zarinpal-adapter";
import type {
  FinalizePaymentResult,
  ZarinpalCallbackResult,
} from "./types";
import { enqueuePostOrderPaidInTx } from "./post-order-enqueue";
import { ZARINPAL_OPEN_PAYMENT_STATUSES } from "./zarinpal-open-statuses";
import { notifyPanelUser } from "../notifications/in-app";

function openZarinpalPaymentStatus() {
  return or(
    ...ZARINPAL_OPEN_PAYMENT_STATUSES.map((s) => eq(shopPayments.status, s))
  );
}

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

async function refundRequiredForCancelledOrder(
  tx: PortraitDbTx,
  paymentId: string,
  orderId: string
) {
  await tx
    .update(shopPayments)
    .set({
      status: "refund_required",
      rawCallback: { reconcile: "order_cancelled" },
    })
    .where(eq(shopPayments.id, paymentId));
  await tx.insert(channelPublishQueue).values({
    platform: "admin_outbox",
    channelId: "payment_reconcile",
    contentJson: {
      kind: "payment_after_cancel",
      orderId,
      paymentId,
    },
    status: "pending",
    send: false,
    log: "نیازمند بررسی — پرداخت پس از لغو سفارش",
  });
}

export async function finalizeVerifiedPaymentInTx(
  tx: PortraitDbTx,
  payment: typeof shopPayments.$inferSelect
): Promise<FinalizePaymentResult> {
  if (payment.status !== "verified") {
    return null;
  }
  const orderRows = await tx
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) {
    return { ok: false, status: 404, error: "order not found" };
  }
  if (order.status === "pending_payment") {
    const paid = await markOrderPaidInTx(tx, payment.orderId);
    if (paid) {
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
      if (order.userId) {
        await notifyPanelUser({
          userId: order.userId,
          kind: "payment_verified",
          title: "پرداخت موفق",
          body: `سفارش ${payment.orderId} با موفقیت پرداخت شد.`,
        });
      }
    }
    return { ok: true, duplicate: !paid, orderId: payment.orderId };
  }
  if (
    order.status === "paid" ||
    order.status === "fulfillment" ||
    order.status === "completed"
  ) {
    return { ok: true, duplicate: true, orderId: payment.orderId };
  }
  if (order.status === "cancelled") {
    await refundRequiredForCancelledOrder(tx, payment.id, payment.orderId);
    return { ok: false, status: 409, error: "order cancelled" };
  }
  return { ok: false, status: 409, error: "order not payable" };
}

export async function handleZarinpalCallback(input: {
  authority: string;
  statusParam?: string;
}): Promise<ZarinpalCallbackResult> {
  if (!(await isModuleEnabled("payments"))) {
    return { ok: false, status: 403, error: "module disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false, status: 503, error: "no db" };
  const payments = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.authority, input.authority))
    .limit(1);
  const payment = payments[0];
  if (!payment) return { ok: false, status: 404, error: "payment not found" };

  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order || payment.amount !== order.totalAmount) {
    return { ok: false, status: 400, error: "amount mismatch" };
  }

  if (payment.status === "verified") {
    const out = await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = rows[0]!;
      return finalizeVerifiedPaymentInTx(tx, p);
    });
    if (out && out.ok) {
      return { ok: true, orderId: out.orderId, duplicate: out.duplicate, refId: payment.refId ?? undefined };
    }
    if (out && out.ok === false) {
      return { ok: false, status: out.status, error: out.error };
    }
    return { ok: true, orderId: payment.orderId, duplicate: true };
  }

  if (input.statusParam === "NOK") {
    await db
      .update(shopPayments)
      .set({ status: "failed", rawCallback: { status: input.statusParam } })
      .where(
        and(
          eq(shopPayments.id, payment.id),
          eq(shopPayments.status, "initiated")
        )
      );
    return { ok: false, status: 400, error: "cancelled" };
  }

  const verify = await zarinpalVerifyDetailed({
    authority: input.authority,
    amount: payment.amount,
    paymentCreatedAt: payment.createdAt,
  });

  if (verify.ok === false && "retry" in verify && verify.retry) {
    await db
      .update(shopPayments)
      .set({
        status: "verify_pending",
        lastError: verify.error,
        rawCallback: { code: verify.code, pending: true },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()));
    return {
      ok: false,
      status: 503,
      error: "verify_pending",
      errorCode: "retry",
    };
  }

  if (verify.ok === false) {
    await db
      .update(shopPayments)
      .set({
        status: "failed",
        lastError: verify.error,
        rawCallback: { code: verify.code, failed: true },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()));
    return {
      ok: false,
      status: 400,
      error: verify.error,
      errorCode: verify.code != null ? String(verify.code) : undefined,
    };
  }

  const verifiedRef = verify.refId;
  const verifiedCode = verify.code;

  const result = await db.transaction(async (tx) => {
    const [verified] = await tx
      .update(shopPayments)
      .set({
        status: "verified",
        refId: verifiedRef,
        verifiedAt: new Date(),
        lastError: null,
        rawCallback: { refId: verifiedRef, code: verifiedCode },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()))
      .returning();
    if (!verified) {
      const current = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = current[0];
      if (p?.status === "verified") {
        const fin = await finalizeVerifiedPaymentInTx(tx, p);
        if (fin?.ok) {
          return {
            ok: true as const,
            duplicate: true,
            orderId: payment.orderId,
            refId: p.refId ?? verifiedRef,
          };
        }
        if (fin && fin.ok === false) {
          return { ok: false as const, status: fin.status, error: fin.error };
        }
      }
      return { ok: false as const, status: 409, error: "already processed" };
    }
    const paid = await markOrderPaidInTx(tx, payment.orderId);
    if (!paid) {
      const orderNow = await tx
        .select()
        .from(shopOrders)
        .where(eq(shopOrders.id, payment.orderId))
        .limit(1);
      const st = orderNow[0]?.status;
      if (st === "cancelled") {
        await refundRequiredForCancelledOrder(tx, payment.id, payment.orderId);
        return { ok: false as const, status: 409, error: "order cancelled" };
      }
      if (st === "paid" || st === "fulfillment" || st === "completed") {
        return {
          ok: true as const,
          duplicate: true,
          orderId: payment.orderId,
          refId: verifiedRef,
        };
      }
    } else {
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
    }
    return {
      ok: true as const,
      duplicate: !paid,
      orderId: payment.orderId,
      refId: verifiedRef,
    };
  });

  return result;
}