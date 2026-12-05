import assert from "node:assert/strict";
import test from "node:test";

test("expired status is eligible for verify finalize", async () => {
  const { ZARINPAL_OPEN_PAYMENT_STATUSES } = await import(
    "../lib/payments/zarinpal-open-statuses.ts"
  );
  assert.ok(ZARINPAL_OPEN_PAYMENT_STATUSES.includes("expired"));
  assert.deepEqual(
    [...ZARINPAL_OPEN_PAYMENT_STATUSES].sort(),
    ["expired", "failed", "initiated", "verify_pending"].sort()
  );
});