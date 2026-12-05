import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("computeRenewBillingPreview", () => {
  it("uses one now for preview window", async () => {
    const { computeRenewBillingPreview } = await import("../lib/subscriptions/renew-billing-preview.ts");
    const now = new Date("2026-01-01T12:00:00.000Z");
    const sub = {
      status: "active",
      endsAt: new Date("2025-12-20T12:00:00.000Z"),
      startedAt: new Date("2025-12-01T12:00:00.000Z"),
    };
    const preview = computeRenewBillingPreview(sub, 30, now);
    assert.equal(preview.billingPeriodStart.getTime(), now.getTime());
    assert.equal(preview.billingPeriodEnd.getTime(), now.getTime() + 30 * 86400000);
  });

  it("early renew starts at previous endsAt", async () => {
    const { computeRenewBillingPreview } = await import("../lib/subscriptions/renew-billing-preview.ts");
    const now = new Date("2026-01-15T12:00:00.000Z");
    const endsAt = new Date("2026-02-01T12:00:00.000Z");
    const sub = { status: "active", endsAt, startedAt: new Date("2025-12-01T12:00:00.000Z") };
    const preview = computeRenewBillingPreview(sub, 30, now);
    assert.equal(preview.billingPeriodStart.getTime(), endsAt.getTime());
  });
});