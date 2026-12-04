import { redirect } from "next/navigation";
import { getPanelUser } from "../panel/auth-context";
import { createOrderIdempotent } from "../store/order-engine";
import { OrderEngineError } from "../store/order-errors";
import { payOrderWithWalletAndMark } from "../wallet/pay-order";
import { recordPaymentInit } from "../payments/service";
import { zarinpalGateway } from "../payments/zarinpal-adapter";
import { getSiteUrl } from "../site-url";
import { isModuleEnabled } from "../modules/registry";
import {
  assertTopupAmount,
  createWalletTopupOrderIdempotent,
} from "../wallet/topup-order";
import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopPlans } from "../../db/schema";
import { resolveOrderLine } from "../store/pricing-resolve";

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
    if (order.created && line.lineTotalIrr !== order.order.totalAmount) {
      throw new OrderEngineError("pricing_changed", "pricing mismatch", 409);
    }
    return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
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

async function payOrRedirect(
  userId: string,
  orderId: string,
  amount: bigint,
  paymentMethod: "zarinpal" | "wallet"
) {
  if (paymentMethod === "wallet") {
    await payOrderWithWalletAndMark(orderId, userId);
    redirect(`/portrait-shop/payment-result?orderId=${orderId}`);
  }
  if (!(await isModuleEnabled("payments"))) {
    throw new OrderEngineError("module_disabled", "payments disabled", 403);
  }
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
    idempotencyKey: `zp-${orderId}`,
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