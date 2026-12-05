import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { internalQueueJobs, shopPayments } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { zarinpalReversePayment } from "./zarinpal-adapter";
import { writeShopAdminAudit } from "../store/admin-audit";

const REVERSE_WINDOW_MS = 30 * 60_000;

export async function reverseZarinpalPayment(input: {
  paymentId: string;
  adminUserId: string;
  confirmToken: string;
}) {
  if (!(await isModuleEnabled("zarinpal_reverse"))) {
    return { ok: false as const, message: "module disabled" };
  }
  if (process.env.ZARINPAL_REVERSE_ENABLED !== "true") {
    return { ok: false as const, message: "ZARINPAL_REVERSE_ENABLED not true" };
  }
  if (input.confirmToken !== input.paymentId) {
    return { ok: false as const, message: "confirm token mismatch" };
  }
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db" };
  const [payment] = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.id, input.paymentId))
    .limit(1);
  if (!payment?.authority || payment.status !== "verified") {
    return { ok: false as const, message: "payment not reversible" };
  }
  const verifiedAt = payment.verifiedAt ?? payment.createdAt;
  if (Date.now() - verifiedAt.getTime() > REVERSE_WINDOW_MS) {
    await db
      .insert(internalQueueJobs)
      .values({
        jobType: "manual_refund_queue",
        payload: { paymentId: payment.id, reason: "reverse_window_expired" },
        status: "pending",
        dedupeKey: `manual-refund-${payment.id}`,
      })
      .onConflictDoNothing({
        target: [internalQueueJobs.jobType, internalQueueJobs.dedupeKey],
      });
    return { ok: false as const, message: "window expired; queued manual refund" };
  }
  const out = await zarinpalReversePayment(payment.authority);
  await db.transaction(async (tx) => {
    if (out.ok) {
      await tx
        .update(shopPayments)
        .set({ status: "reversed", lastError: null })
        .where(eq(shopPayments.id, payment.id));
    }
    await writeShopAdminAudit(
      {
        actorUserId: input.adminUserId,
        entity: "shop_payments",
        entityId: payment.id,
        action: out.ok ? "zarinpal_reverse" : "zarinpal_reverse_failed",
        before: payment,
        after: {
          code: out.code,
          error: out.ok ? null : "error" in out ? out.error : "reverse failed",
        },
      },
      tx
    );
  });
  if (out.ok) return { ok: true as const, code: out.code };
  return { ok: false as const, message: "error" in out ? out.error : "reverse failed" };
}