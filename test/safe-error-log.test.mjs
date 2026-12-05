import assert from "node:assert/strict";
import test from "node:test";

test("safeErrorForStorage masks secrets in last_error payloads", async () => {
  const { safeErrorForStorage } = await import("../lib/log/safe-error-log.ts");
  const msg =
    "smtp://user:pass@host ok Bearer abcdefghijklmnopqrstuvwxyz012345 info@test.com +989120835424";
  const out = safeErrorForStorage(msg);
  assert.ok(!out.includes("info@test.com"));
  assert.ok(!out.includes("smtp://user"));
  assert.match(out, /\[email\]/);
});