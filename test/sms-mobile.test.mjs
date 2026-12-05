import assert from "node:assert/strict";
import test from "node:test";

test("normalize sms.ir mobile", async () => {
  const { normalizeSmsIrMobile } = await import("../lib/sms/normalize-mobile.ts");
  assert.equal(normalizeSmsIrMobile("09121234567"), "9121234567");
  assert.equal(normalizeSmsIrMobile("989121234567"), "9121234567");
  assert.equal(normalizeSmsIrMobile("bad"), null);
});