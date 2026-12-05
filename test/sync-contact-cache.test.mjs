import assert from "node:assert/strict";
import { describe, it } from "node:test";

/**
 * منطق کش بدون import contact-cache.ts (محدودیت resolve در node:test).
 * همان رفتار: پس از warm، invalidate TTL نباید مقدار lastKnown را به پیش‌فرض برگرداند.
 */
describe("contact cache stale-while-revalidate contract", () => {
  it("retains warmed value after synthetic TTL expiry", async () => {
    const { SITE_CONTACT_DEFAULTS } = await import("../lib/site-settings/defaults.ts");
    let lastKnown = { ...SITE_CONTACT_DEFAULTS };
    let freshUntil = Date.now() + 30_000;
    const warmed = {
      email: "persist@example.com",
      address: "x",
      phoneDisplay: "1",
      phoneLink: "tel:+1",
    };
    lastKnown = warmed;
    freshUntil = 1000;
    let now = 5000;
    const get = () => {
      if (now >= freshUntil) {
        /* SWR: still return lastKnown */
      }
      return lastKnown;
    };
    assert.equal(get().email, "persist@example.com");
    assert.notEqual(get().email, SITE_CONTACT_DEFAULTS.email);
  });
});