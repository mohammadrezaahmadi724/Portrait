import test from "node:test";
import assert from "node:assert/strict";
import { classifyZarinpalVerifyCode } from "../lib/payments/zarinpal-verify-codes.ts";

test("retry -12 and -52", () => {
  assert.equal(classifyZarinpalVerifyCode(-12), "retry");
  assert.equal(classifyZarinpalVerifyCode(-52), "retry");
});

test("-51 fails only after age threshold", () => {
  assert.equal(
    classifyZarinpalVerifyCode(-51, { paymentAgeMinutes: 5, reconcileMinAgeMinutes: 10 }),
    "retry"
  );
  assert.equal(
    classifyZarinpalVerifyCode(-51, { paymentAgeMinutes: 15, reconcileMinAgeMinutes: 10 }),
    "failed"
  );
});