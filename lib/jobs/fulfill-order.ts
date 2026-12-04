import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopOrderItems, shopOrders } from "../../db/schema";
import { createFulfillmentForOrderItem } from "../fulfillment/dispatch";
import { createSubscription, renewSubscriptionAfterPayment } from "../subscriptions/lifecycle";
import { applyWalletDelta } from "../wallet/ledger";
import { createHash, randomBytes } from "crypto";
import { templateActivationTokens } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export async function runPostOrderPaid(orderId: string) {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const orders = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = orders[0];
  if (!order?.userId) return { ok: false, message: "no user" };
  const meta = order.metadata as { kind?: string };
  if (meta.kind === "wallet_topup") {
    await applyWalletDelta({
      userId: order.userId,
      amountRial: order.totalAmount,
      kind: "gateway_topup",
      referenceId: order.id,
      note: "شارژ کیف پول",
    });
    return { ok: true, message: "wallet topped up" };
  }
  const items = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId));
  for (const item of items) {
    const cfg = item.configJson as { productType?: string; accountDeliveryType?: string };
    await createFulfillmentForOrderItem(item.id);
    const renewId = (item.configJson as { renewSubscriptionId?: string })
      .renewSubscriptionId;
    if (renewId) {
      await renewSubscriptionAfterPayment(renewId);
    } else if (cfg.productType === "subscription" && item.productId) {
      await createSubscription({
        userId: order.userId,
        productId: item.productId,
        planId: item.planId ?? undefined,
      });
    }
    if (cfg.productType === "template" && (await isModuleEnabled("template_activation_token"))) {
      const domain = String((item.configJson as { domain?: string }).domain ?? "").trim();
      if (domain) {
        const plain = randomBytes(24).toString("hex");
        const tokenHash = createHash("sha256").update(plain).digest("hex");
        await db.insert(templateActivationTokens).values({
          orderItemId: item.id,
          templateProductId: item.productId!,
          domain: domain.toLowerCase(),
          tokenHash,
        });
      }
    }
  }
  return { ok: true, message: "fulfillment queued" };
}