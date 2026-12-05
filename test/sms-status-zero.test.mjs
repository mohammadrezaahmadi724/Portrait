import assert from "node:assert/strict";
import test from "node:test";

test("sms status 0 retries", async () => {
  const { classifySmsIrStatus } = await import("../lib/sms/sms-ir-status.ts");
  assert.equal(classifySmsIrStatus(0, 200), "retry");
});