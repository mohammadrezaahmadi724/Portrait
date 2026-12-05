import type { PortraitDbTx } from "../../db/client";
import { shopSubscriptionRenewals } from "../../db/schema/commerce";
import { isPgUniqueViolation } from "../db/pg-errors";
import { previewRenewSubscriptionInTx, renewSubscriptionInTx } from "./lifecycle";
import { renewInsertValues } from "./renew-insert-values";

/** منطق تمدید در fulfill-order (قابل تست با DB mock). */
export async function fulfillRenewOrderItemInTx(
  tx: PortraitDbTx,
  input: { orderItemId: string; renewSubscriptionId: string; now?: Date }
): Promise<{ insertedRenewal: boolean; billingPeriodStart: Date; billingPeriodEnd: Date }> {
  const now = input.now ?? new Date();
  const preview = await previewRenewSubscriptionInTx(tx, input.renewSubscriptionId, now);
  let insertedRenewal = false;
  try {
    const inserted = await tx
      .insert(shopSubscriptionRenewals)
      .values(
        renewInsertValues({
          orderItemId: input.orderItemId,
          renewSubscriptionId: input.renewSubscriptionId,
          preview,
        })
      )
      .onConflictDoNothing()
      .returning({ id: shopSubscriptionRenewals.id });
    insertedRenewal = Boolean(inserted[0]);
    if (insertedRenewal) {
      await renewSubscriptionInTx(tx, input.renewSubscriptionId, preview, now);
    }
  } catch (e) {
    if (!isPgUniqueViolation(e)) throw e;
  }
  return {
    insertedRenewal,
    billingPeriodStart: preview.billingPeriodStart,
    billingPeriodEnd: preview.billingPeriodEnd,
  };
}