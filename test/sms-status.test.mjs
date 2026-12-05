import assert from "node:assert/strict";
import test from "node:test";

test("sms.ir status classification", async () => {
  const { classifySmsIrStatus } = await import("../lib/sms/sms-ir-status.ts");
  assert.equal(classifySmsIrStatus(1, 200), "success");
  assert.equal(classifySmsIrStatus(20, 200), "retry");
  assert.equal(classifySmsIrStatus(102, 200), "credit_stop");
  assert.equal(classifySmsIrStatus(114, 200), "permanent_fail");
  assert.equal(classifySmsIrStatus(0, 429), "retry");
});