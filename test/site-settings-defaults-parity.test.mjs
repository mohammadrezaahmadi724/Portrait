import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("SITE_CONTACT_DEFAULTS parity", () => {
  it("matches between defaults.ts and sync-contact.mjs", async () => {
    const ts = await import("../lib/site-settings/defaults.ts");
    const mjs = await import("../lib/site-settings/sync-contact.mjs");
    assert.deepEqual(mjs.SITE_CONTACT_DEFAULTS, ts.SITE_CONTACT_DEFAULTS);
  });
});