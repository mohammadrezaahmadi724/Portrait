import assert from "node:assert/strict";
import test from "node:test";

test("captcha off path skips when module or form disabled", async () => {
  const { shouldSkipCaptcha } = await import("../lib/captcha/skip-policy.ts");
  assert.equal(shouldSkipCaptcha(false, true), true);
  assert.equal(shouldSkipCaptcha(true, false), true);
  assert.equal(shouldSkipCaptcha(true, true), false);
});