import { redirect } from "next/navigation";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { getPanelUser } from "../panel/auth-context";
import { createOrderIdempotent } from "../store/order-engine";
import { OrderEngineError } from "../store/order-errors";
import { payOrderWithWalletAndMark } from "../wallet/pay-order";
import { recordPaymentInit } from "../payments/service";
import { zarinpalGateway, zarinpalStartPayUrl } from "../payments/zarinpal-adapter";
import { getSiteUrl } from "../site-url";
import { isModuleEnabled } from "../modules/registry";
import { getDb } from "../../db/client";
import { shopOrders, shopPayments } from "../../db/schema";
import { ZARINPAL_MIN_AMOUNT_RIAL } from "../money/decimal-rial";
import { zarinpalAuthorityTtlMinutes } from "../payments/zarinpal-env";
import { ZARINPAL_MAX_AMOUNT_RIAL } from "../payments/zarinpal-verify-codes";
import {
  assertTopupAmount,
  createWalletTopupOrderIdempotent,
} from "../wallet/topup-order";
import { shopPlans } from "../../db/schema";
import { resolveOrderLine } from "../store/pricing-resolve";
import { applyUpgradeProrationToOrder } from "../subscriptions/apply-upgrade-checkout";

export async function checkoutFromWebsite(input: {
  productId?: string;
  planId?: string;
  paymentMethod: "zarinpal" | "wallet";
  domain?: string;
  topupRial?: bigint;
  checkoutNonce?: string;
  renewSubscriptionId?: string;
  upgradeSubscriptionId?: string;
  targetPlanId?: string;
  accountDeliveryType?: string;
}) {
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login?next=/portrait-shop");
  }

  if (input.topupRial && input.topupRial > BigInt(0)) {
    if (!(await isModuleEnabled("wallet"))) {
      throw new OrderEngineError("module_disabled", "wallet disabled", 403);
    }
    assertTopupAmount(input.topupRial);
    const nonce = requireNonce(input.checkoutNonce);
    const order = await createWalletTopupOrderIdempotent({
      userId: user.id,
      amountRial: input.topupRial,
      idempotencyKey: `wallet-topup-${user.id}-${nonce}`,
    });
    return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
  }

  if (!input.productId) {
    throw new OrderEngineError("invalid", "product required", 400);
  }

  const nonce = requireNonce(input.checkoutNonce);
  const config: Record<string, unknown> = {};
  if (input.domain?.trim()) {
    config.domain = input.domain.trim();
  }
  if (input.renewSubscriptionId) {
    config.renewSubscriptionId = input.renewSubscriptionId;
  }
  if (input.upgradeSubscriptionId && input.targetPlanId) {
    config.upgradeSubscriptionId = input.upgradeSubscriptionId;
    config.targetPlanId = input.targetPlanId;
  }
  if (input.accountDeliveryType) {
    config.accountDeliveryType = input.accountDeliveryType;
  }

  if (input.upgradeSubscriptionId && input.targetPlanId && !input.planId) {
    const db = getDb();
    if (!db) throw new OrderEngineError("no_database", "no db", 503);
    const line = await db.transaction(async (tx) =>
      resolveOrderLine(tx, {
        productId: input.productId!,
        planId: input.targetPlanId,
        quantity: 1,
        config,
      })
    );
    const order = await createOrderIdempotent({
      userId: user.id,
      source: "website",
      lines: [
        {
          productId: input.productId,
          planId: input.targetPlanId,
          quantity: 1,
          config,
        },
      ],
      idempotencyKey: `checkout-${user.id}-${nonce}`,
    });
    await applyUpgradeProrationToOrder(order.order.id);
    const db2 = getDb();
    const refreshed = db2
      ? await db2.select().from(shopOrders).where(eq(shopOrders.id, order.order.id)).limit(1)
      : [];
    const total = refreshed[0]?.totalAmount ?? order.order.totalAmount;
  if (order.created && line.lineTotalIrr !== order.order.totalAmount && !refreshed[0]?.metadata) {
      throw new OrderEngineError("pricing_changed", "pricing mismatch", 409);
    }
    redirect(
      `/portrait-shop/upgrade-review?orderId=${encodeURIComponent(order.order.id)}`
    );
  }

  const order = await createOrderIdempotent({
    userId: user.id,
    source: "website",
    lines: [
      {
        productId: input.productId,
        planId: input.planId,
        quantity: 1,
        config,
      },
    ],
    idempotencyKey: `checkout-${user.id}-${nonce}`,
  });

  return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
}

function requireNonce(nonce?: string) {
  const n = nonce?.trim();
  if (!n || n.length < 8 || n.length > 128) {
    throw new OrderEngineError("invalid", "checkout nonce required", 400);
  }
  return n;
}

export async function payOrRedirect(
  userId: string,
  orderId: string,
  amount: bigint,
  paymentMethod: "zarinpal" | "wallet"
) {
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) {
    throw new OrderEngineError("order_not_found", "order not found", 404);
  }
  if (order.userId && order.userId !== userId) {
    throw new OrderEngineError("forbidden", "order not owned", 403);
  }
  if (order.status !== "pending_payment") {
    redirect(`/portrait-shop/payment-result?orderId=${orderId}`);
  }
  if (paymentMethod === "wallet") {
    await payOrderWithWalletAndMark(orderId, userId);
    redirect(`/portrait-shop/payment-result?orderId=${orderId}`);
  }
  if (!(await isModuleEnabled("payments"))) {
    throw new OrderEngineError("module_disabled", "payments disabled", 403);
  }
  if (amount < ZARINPAL_MIN_AMOUNT_RIAL) {
    throw new OrderEngineError(
      "invalid_price",
      "amount below Zarinpal minimum (10000 Rial per Zarinpal docs)",
      400
    );
  }
  if (amount > ZARINPAL_MAX_AMOUNT_RIAL) {
    throw new OrderEngineError(
      "invalid_price",
      "amount above Zarinpal maximum per official docs",
      400
    );
  }
  const authorityTtl = zarinpalAuthorityTtlMinutes();
  const live = await db
    .select()
    .from(shopPayments)
    .where(
      and(
        eq(shopPayments.orderId, orderId),
        eq(shopPayments.status, "initiated"),
        isNotNull(shopPayments.authority)
      )
    )
    .orderBy(desc(shopPayments.createdAt))
    .limit(1);
  const liveRow = live[0];
  if (liveRow?.authority && authorityTtl != null) {
    const ageMin = (Date.now() - liveRow.createdAt.getTime()) / 60_000;
    if (ageMin < authorityTtl) {
      redirect(zarinpalStartPayUrl(liveRow.authority));
    }
    await db
      .update(shopPayments)
      .set({ status: "expired", lastError: "authority_ttl" })
      .where(
        and(
          eq(shopPayments.id, liveRow.id),
          eq(shopPayments.status, "initiated")
        )
      );
  } else if (liveRow?.authority && authorityTtl == null) {
    redirect(zarinpalStartPayUrl(liveRow.authority));
  }
  const counted = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(shopPayments)
    .where(eq(shopPayments.orderId, orderId));
  const meta = order.metadata as { upgradeProration?: { computedAt?: string } };
  if (meta.upgradeProration?.computedAt) {
    const { refreshUpgradeProrationIfStale } = await import(
      "../subscriptions/apply-upgrade-checkout"
    );
    await refreshUpgradeProrationIfStale(orderId, new Date());
    const refreshed = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, orderId))
      .limit(1);
    if (refreshed[0] && refreshed[0].totalAmount !== amount) {
      amount = refreshed[0].totalAmount;
    }
  }
  const attemptNo = Number(counted[0]?.c ?? 0) + 1;
  const callbackUrl = `${getSiteUrl()}/api/payments/callback/zarinpal`;
  const init = await zarinpalGateway.initiate({
    orderId,
    amount,
    currency: "IRR",
    description: `Portrait order ${orderId}`,
    callbackUrl,
  });
  if (!init.ok) {
    const err = "error" in init ? init.error : "payment failed";
    throw new OrderEngineError("payment_failed", err, 502);
  }
  await recordPaymentInit({
    orderId,
    gateway: "zarinpal",
    amount,
    authority: init.authority,
    idempotencyKey: `zp-${orderId}-${attemptNo}`,
  });
  redirect(init.redirectUrl);
}

export async function resolveUpgradePlans(productId: string) {
  const db = getDb();
  if (!db) return [];
  return db
    .select()
    .from(shopPlans)
    .where(eq(shopPlans.productId, productId))
    .limit(50);
}