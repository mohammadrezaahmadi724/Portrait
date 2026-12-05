import assert from "node:assert/strict";
import test from "node:test";

test("renew insert row matches early-renew billing preview", async () => {
  const { computeRenewBillingPreview } = await import("../lib/subscriptions/renew-billing-preview.ts");
  const { renewInsertValues } = await import("../lib/subscriptions/renew-insert-values.ts");

  const endsAt = new Date("2025-02-01T00:00:00.000Z");
  const now = new Date("2025-01-10T00:00:00.000Z");
  const subRow = {
    status: "active",
    endsAt,
    startedAt: new Date("2025-01-01T00:00:00.000Z"),
  };
  const preview = computeRenewBillingPreview(subRow, 30, now);
  const row = renewInsertValues({
    orderItemId: "item-1",
    renewSubscriptionId: "sub-1",
    preview,
  });

  assert.equal(row.orderItemId, "item-1");
  assert.equal(row.subscriptionId, "sub-1");
  assert.equal(row.billingPeriodStart.toISOString(), preview.billingPeriodStart.toISOString());
  assert.equal(row.billingPeriodEnd.toISOString(), preview.billingPeriodEnd.toISOString());
  assert.equal(row.billingPeriodStart.getTime(), endsAt.getTime());
});