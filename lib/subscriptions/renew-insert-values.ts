import type { RenewBillingPreview } from "./renew-billing-preview";

export function renewInsertValues(input: {
  orderItemId: string;
  renewSubscriptionId: string;
  preview: RenewBillingPreview;
}) {
  return {
    orderItemId: input.orderItemId,
    subscriptionId: input.renewSubscriptionId,
    billingPeriodStart: input.preview.billingPeriodStart,
    billingPeriodEnd: input.preview.billingPeriodEnd,
  };
}