import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { markOrderPaidIdempotent } from "../store/order-engine";
import { zarinpalGateway } from "./zarinpal-adapter";

export async function recordPaymentInit(input: {
  orderId: string;
  gateway: string;
  amount: bigint;
  authority?: string;
  idempotencyKey?: string;
}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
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
  if (payment.status === "verified") {
    return { ok: true, duplicate: true, orderId: payment.orderId };
  }
  if (input.statusParam === "NOK") {
    await db
      .update(shopPayments)
      .set({ status: "failed", rawCallback: { status: input.statusParam } })
      .where(eq(shopPayments.id, payment.id));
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
      .where(eq(shopPayments.id, payment.id));
    return { ok: false, error: verifyError, status: 400 };
  }
  await db
    .update(shopPayments)
    .set({
      status: "verified",
      refId: verify.refId,
      verifiedAt: new Date(),
      rawCallback: { refId: verify.refId },
    })
    .where(eq(shopPayments.id, payment.id));
  await markOrderPaidIdempotent(payment.orderId, payment.id);
  return { ok: true, duplicate: false, orderId: payment.orderId, refId: verify.refId };
}