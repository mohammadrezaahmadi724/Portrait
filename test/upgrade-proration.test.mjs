import assert from "node:assert/strict";
import test from "node:test";

test("upgrade proration charge = price diff prorated", async () => {
  const { computeUpgradeProration } = await import(
    "../lib/subscriptions/upgrade-proration.ts"
  );
  const start = new Date("2025-01-01T00:00:00.000Z");
  const end = new Date("2025-01-31T00:00:00.000Z");
  const paid = BigInt(3000000);
  const target = BigInt(6000000);
  const mid = new Date("2025-01-16T00:00:00.000Z");
  const half = computeUpgradeProration({
    periodStart: start,
    periodEnd: end,
    paidAmount: paid,
    targetPrice: target,
    now: mid,
  });
  assert.equal(half.ok, true);
  assert.equal(half.charge, BigInt(1500000));

  const atStart = computeUpgradeProration({
    periodStart: start,
    periodEnd: end,
    paidAmount: paid,
    targetPrice: target,
    now: start,
  });
  assert.equal(atStart.ok && atStart.charge, target - paid);

  const atEnd = computeUpgradeProration({
    periodStart: start,
    periodEnd: end,
    paidAmount: paid,
    targetPrice: target,
    now: end,
  });
  assert.equal(atEnd.ok, false);
  assert.equal(atEnd.error, "تمدید کنید");

  const halfUp = computeUpgradeProration({
    periodStart: new Date("2025-01-01T00:00:00.000Z"),
    periodEnd: new Date("2025-01-03T00:00:00.000Z"),
    paidAmount: BigInt(1),
    targetPrice: BigInt(11),
    now: new Date("2025-01-02T12:00:00.000Z"),
  });
  assert.equal(halfUp.ok && halfUp.charge, BigInt(3));

  const bad = computeUpgradeProration({
    periodStart: end,
    periodEnd: start,
    paidAmount: paid,
    targetPrice: target,
    now: mid,
  });
  assert.equal(bad.ok, false);
});