import assert from "node:assert/strict";
import test from "node:test";

test("early renew + upgrade charges sum of both prepaid windows", async () => {
  const { computeUpgradeProrationSegments } = await import(
    "../lib/subscriptions/upgrade-proration.ts"
  );
  const now = new Date("2025-01-11T00:00:00.000Z");
  const seg1 = {
    periodStart: new Date("2025-01-01T00:00:00.000Z"),
    periodEnd: new Date("2025-01-31T00:00:00.000Z"),
    paidAmount: BigInt(1_000_000),
  };
  const seg2 = {
    periodStart: new Date("2025-01-31T00:00:00.000Z"),
    periodEnd: new Date("2025-03-02T00:00:00.000Z"),
    paidAmount: BigInt(1_000_000),
  };
  const r = computeUpgradeProrationSegments([seg1, seg2], BigInt(2_000_000), now);
  assert.equal(r.ok, true);
  assert.equal(r.charge, BigInt(1_666_667));
});