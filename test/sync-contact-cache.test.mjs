import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("contact cache stale-while-revalidate contract", () => {
  it("retains warmed value after synthetic TTL expiry", async () => {
    const { SITE_CONTACT_DEFAULTS } = await import("../lib/site-settings/defaults.ts");
    const {
      __resetSiteContactSyncForTests,
      registerSiteContactRefresh,
      warmSiteContactSyncCache,
      getSiteContactSync,
      invalidateSiteContactSyncCache,
    } = await import("../lib/site-settings/contact-cache.mjs");

    __resetSiteContactSyncForTests();
    const warmed = {
      email: "persist@example.com",
      address: "x",
      phoneDisplay: "1",
      phoneLink: "tel:+1",
    };
    warmSiteContactSyncCache(warmed);

    registerSiteContactRefresh(async () => warmed);

    invalidateSiteContactSyncCache();
    assert.equal(getSiteContactSync().email, "persist@example.com");
    await new Promise((r) => setImmediate(r));
    assert.equal(getSiteContactSync().email, "persist@example.com");
    assert.notEqual(getSiteContactSync().email, SITE_CONTACT_DEFAULTS.email);
  });
});