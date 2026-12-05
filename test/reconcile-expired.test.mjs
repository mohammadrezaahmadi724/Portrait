import assert from "node:assert/strict";
import test from "node:test";

test("reconcile includes expired status", async () => {
  const { ZARINPAL_OPEN_PAYMENT_STATUSES } = await import(
    "../lib/payments/zarinpal-open-statuses.ts"
  );
  assert.ok(ZARINPAL_OPEN_PAYMENT_STATUSES.includes("expired"));
});

test("isPaymentTooOldForReconcile", async () => {
  const { isPaymentTooOldForReconcile } = await import("../lib/payments/reconcile-age.ts");
  const now = new Date("2025-06-01T12:00:00.000Z");
  const old = new Date("2025-05-01T12:00:00.000Z");
  const recent = new Date("2025-06-01T11:00:00.000Z");
  assert.equal(isPaymentTooOldForReconcile(old, now, 24), true);
  assert.equal(isPaymentTooOldForReconcile(recent, now, 24), false);
  assert.equal(isPaymentTooOldForReconcile(old, now, null), false);
});