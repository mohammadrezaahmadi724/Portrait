import test from "node:test";
import assert from "node:assert/strict";
import { usdToIrrRounded } from "../lib/money/decimal-rial.ts";

test("usdToIrrRounded half-up", () => {
  assert.equal(usdToIrrRounded("1", "42000"), 42000n);
  assert.equal(usdToIrrRounded("1.00005", "42000"), 42000n);
  assert.equal(usdToIrrRounded("1.0001", "42000"), 42004n);
  assert.equal(usdToIrrRounded("10.25", "37500.1234"), 384376n);
});