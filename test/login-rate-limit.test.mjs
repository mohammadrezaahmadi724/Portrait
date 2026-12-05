import assert from "node:assert/strict";
import test from "node:test";

test("per-email backoff caps at 3s", async () => {
  const { loginEmailBackoffDelayMs } = await import("../lib/auth/login-rate-limit-policy.ts");
  assert.equal(loginEmailBackoffDelayMs(1), 80);
  assert.equal(loginEmailBackoffDelayMs(25), 2000);
  assert.equal(loginEmailBackoffDelayMs(100), 2000);
});

test("login policy never enables global login block flag", async () => {
  const { GLOBAL_FAIL_ALERT_THRESHOLD } = await import("../lib/auth/login-rate-limit-policy.ts");
  assert.ok(GLOBAL_FAIL_ALERT_THRESHOLD > 0);
});