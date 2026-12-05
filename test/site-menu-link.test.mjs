import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("isValidSiteMenuHref", () => {
  it("allows internal paths and rejects external", async () => {
    const { isValidSiteMenuHref } = await import("../lib/site-menu/validate-link.ts");
    assert.equal(isValidSiteMenuHref("/about.html"), true);
    assert.equal(isValidSiteMenuHref("#"), true);
    assert.equal(isValidSiteMenuHref("javascript:alert(1)"), false);
    assert.equal(isValidSiteMenuHref("//evil.com"), false);
    assert.equal(isValidSiteMenuHref("https://x.com"), false);
  });
});