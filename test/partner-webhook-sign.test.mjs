import assert from "node:assert/strict";
import test from "node:test";

test("partner webhook hmac", async () => {
  const { signPartnerWebhook } = await import("../lib/partner/webhook-sign.ts");
  const body = '{"event":"order.paid"}';
  const sig1 = signPartnerWebhook(body, "secret", "123");
  const sig2 = signPartnerWebhook(body, "secret", "123");
  assert.equal(sig1, sig2);
  assert.notEqual(sig1, signPartnerWebhook(body, "secret", "124"));
});