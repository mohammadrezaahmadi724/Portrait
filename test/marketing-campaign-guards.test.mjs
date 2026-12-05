import assert from "node:assert/strict";
import test from "node:test";

test("marketingCampaignCanStart requires HMAC key", async () => {
  const { marketingCampaignCanStart } = await import("../lib/email/campaign-guards.ts");
  const r = marketingCampaignCanStart({});
  assert.equal(r.ok, false);
});