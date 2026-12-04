import { redirect } from "next/navigation";
import { getPanelUser } from "../panel/auth-context";
import { createOrderIdempotent } from "../store/order-engine";
import { OrderEngineError } from "../store/order-errors";
import { payOrderWithWalletAndMark } from "../wallet/pay-order";
import { recordPaymentInit } from "../payments/service";
import { zarinpalGateway } from "../payments/zarinpal-adapter";
import { getSiteUrl } from "../site-url";
import { isModuleEnabled } from "../modules/registry";

export async function checkoutFromWebsite(input: {
  productId?: string;
  planId?: string;
  paymentMethod: "zarinpal" | "wallet";
  domain?: string;
  topupRial?: bigint;
}) {
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login?next=/portrait-shop");
  }

  if (input.topupRial && input.topupRial > BigInt(0)) {
    if (!(await isModuleEnabled("wallet"))) {
      throw new OrderEngineError("module_disabled", "wallet disabled", 403);
    }
    const order = await createOrderIdempotent({
      userId: user.id,
      source: "website",
      walletTopupRial: input.topupRial,
      idempotencyKey: `wallet-topup-${user.id}-${Date.now()}`,
    });
    return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
  }

  if (!input.productId) {
    throw new OrderEngineError("invalid", "product required", 400);
  }

  const config: Record<string, unknown> = {};
  if (input.domain?.trim()) {
    config.domain = input.domain.trim();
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
    idempotencyKey: `checkout-${user.id}-${input.productId}-${input.planId ?? "noplan"}-${Date.now()}`,
  });

  return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
}

async function payOrRedirect(
  userId: string,
  orderId: string,
  amount: bigint,
  paymentMethod: "zarinpal" | "wallet"
) {
  if (paymentMethod === "wallet") {
    await payOrderWithWalletAndMark(orderId, userId);
    redirect(`/portrait-shop/payment-result?orderId=${orderId}&method=wallet`);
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