import { and, eq, or } from "drizzle-orm";
import { getDb } from "../../db/client";
import {
  shopEntitlementDefinitions,
  shopFulfillments,
  shopOrderItems,
  shopOrders,
  shopPayments,
  shopSubscriptionRenewals,
  shopUserEntitlements,
  templateActivationTokens,
} from "../../db/schema";
import { createFulfillmentForOrderItem } from "../fulfillment/dispatch";
import {
  createSubscriptionForOrderItem,
  renewSubscriptionInTx,
  upgradeSubscriptionPlanAfterPayment,
} from "../subscriptions/lifecycle";
import { applyWalletDelta } from "../wallet/ledger";
import { isModuleEnabled } from "../modules/registry";
import { isPgUniqueViolation } from "../db/pg-errors";
import { encryptTemplateActivationPlain } from "../tokens/template-token-crypto";
import { OrderEngineError } from "../store/order-errors";
import { enqueuePartnerWebhook } from "../partner/webhook-outbound";
import { notifyPanelUser } from "../notifications/in-app";

const manualProductTypes = ["sim_card", "gift_card", "virtual_number"];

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
  if (order.partnerId) {
    await enqueuePartnerWebhook({
      partnerId: order.partnerId,
      event: "order.paid",
      payload: { orderId: order.id, status: order.status },
      dedupeKey: `partner-${order.id}-paid`,
    });
  }
  if (order.status === "cancelled") {
    return { ok: true, message: "skipped cancelled" };
  }
  if (order.status !== "paid" && order.status !== "fulfillment") {
    return { ok: true, message: "skipped status" };
  }

  const { enqueueOrderReceiptNotifications } = await import("./order-receipt-notify");
  await enqueueOrderReceiptNotifications(orderId);

  const meta = order.metadata as { kind?: string };
  if (meta.kind === "wallet_topup") {
    try {
      await applyWalletDelta({
        userId: order.userId,
        amountRial: order.totalAmount,
        kind: "gateway_topup",
        referenceId: order.id,
        note: "شارژ کیف پول",
      });
    } catch (e) {
      if (e instanceof OrderEngineError && e.code === "module_disabled") {
        return { ok: false, message: "wallet_module_disabled" };
      }
      return {
        ok: false,
        message: e instanceof Error ? e.message : "wallet topup failed",
      };
    }
    await db
      .update(shopOrders)
      .set({ status: "completed", updatedAt: new Date() })
      .where(
        and(
          eq(shopOrders.id, orderId),
          or(eq(shopOrders.status, "fulfillment"), eq(shopOrders.status, "paid"))
        )
      );
    return { ok: true, message: "wallet topped up" };
  }

  await db
    .update(shopOrders)
    .set({ status: "fulfillment", updatedAt: new Date() })
    .where(and(eq(shopOrders.id, orderId), eq(shopOrders.status, "paid")));

  const items = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId));

  let pendingManual = false;
  for (const item of items) {
    const cfg = item.configJson as {
      productType?: string;
      renewSubscriptionId?: string;
      upgradeSubscriptionId?: string;
      targetPlanId?: string;
      domain?: string;
    };

    try {
      await createFulfillmentForOrderItem(item.id);
    } catch (e) {
      if (!isPgUniqueViolation(e)) throw e;
    }

    if (cfg.renewSubscriptionId) {
      await db.transaction(async (tx) => {
        try {
          await tx.insert(shopSubscriptionRenewals).values({
            orderItemId: item.id,
            subscriptionId: cfg.renewSubscriptionId!,
          });
        } catch (e) {
          if (!isPgUniqueViolation(e)) throw e;
          return;
        }
        await renewSubscriptionInTx(tx, cfg.renewSubscriptionId!);
      });
    } else if (cfg.upgradeSubscriptionId && cfg.targetPlanId) {
      const { validateUpgradePaymentBeforeFulfill } = await import(
        "../subscriptions/validate-upgrade-payment"
      );
      const pays = await db
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.orderId, orderId));
      const verified = pays.find((p) => p.status === "verified");
      if (verified) {
        const v = await db.transaction((tx) =>
          validateUpgradePaymentBeforeFulfill(tx, orderId, verified.amount)
        );
        if (v === "refund_required") {
          await db
            .update(shopPayments)
            .set({ status: "refund_required", lastError: "upgrade validation failed" })
            .where(eq(shopPayments.id, verified.id));
          continue;
        }
      }
      await upgradeSubscriptionPlanAfterPayment({
        subscriptionId: cfg.upgradeSubscriptionId,
        targetPlanId: cfg.targetPlanId,
        paidOrderId: orderId,
        userId: order.userId,
      });
    } else if (cfg.productType === "subscription" && item.productId) {
      await createSubscriptionForOrderItem({
        userId: order.userId,
        productId: item.productId,
        planId: item.planId ?? undefined,
        sourceOrderItemId: item.id,
      });
    }

    await grantEntitlementsForOrderItem(order.userId, item);

    if (
      cfg.productType === "template" &&
      (await isModuleEnabled("template_activation_token"))
    ) {
      const domain = String(cfg.domain ?? "").trim();
      if (domain) {
        await insertTemplateToken(item, domain);
      }
    }

    const pType = cfg.productType ?? "";
    if (manualProductTypes.includes(pType)) {
      pendingManual = true;
    }
  }

  if (!pendingManual) {
    const open = await db
      .select()
      .from(shopFulfillments)
      .innerJoin(shopOrderItems, eq(shopOrderItems.id, shopFulfillments.orderItemId))
      .where(
        and(eq(shopOrderItems.orderId, orderId), eq(shopFulfillments.status, "pending"))
      )
      .limit(1);
    if (!open[0]) {
      const [done] = await db
        .update(shopOrders)
        .set({ status: "completed", updatedAt: new Date() })
        .where(
          and(eq(shopOrders.id, orderId), eq(shopOrders.status, "fulfillment"))
        )
        .returning();
      if (done?.userId) {
        await notifyPanelUser({
          userId: done.userId,
          kind: "order_delivered",
          title: "تحویل سفارش",
          body: `سفارش ${orderId} تکمیل شد.`,
        });
      }
    }
  }

  return { ok: true, message: "fulfillment done" };
}

async function grantEntitlementsForOrderItem(
  userId: string,
  item: typeof shopOrderItems.$inferSelect
) {
  const db = getDb();
  if (!db || !item.productId) return;
  const defs = await db
    .select()
    .from(shopEntitlementDefinitions)
    .where(
      item.planId
        ? or(
            eq(shopEntitlementDefinitions.productId, item.productId),
            eq(shopEntitlementDefinitions.planId, item.planId)
          )
        : eq(shopEntitlementDefinitions.productId, item.productId)
    );
  const now = new Date();
  for (const def of defs) {
    const validUntil =
      def.durationDays != null
        ? new Date(now.getTime() + def.durationDays * 86400000)
        : null;
    try {
      await db.insert(shopUserEntitlements).values({
        userId,
        definitionId: def.id,
        sourceOrderItemId: item.id,
        quotaRemaining: def.quotaTotal,
        validFrom: now,
        validUntil,
        metadata: { source: "order_fulfillment" },
      });
    } catch (e) {
      if (!isPgUniqueViolation(e)) throw e;
    }
  }
}

async function insertTemplateToken(
  item: typeof shopOrderItems.$inferSelect,
  domain: string
) {
  const db = getDb();
  if (!db || !item.productId) return;
  const { ciphertext, tokenHash } = encryptTemplateActivationPlain();
  try {
    await db.insert(templateActivationTokens).values({
      orderItemId: item.id,
      templateProductId: item.productId,
      domain: domain.toLowerCase(),
      tokenHash,
      tokenCiphertext: ciphertext,
    });
  } catch (e) {
    if (!isPgUniqueViolation(e)) throw e;
  }
}