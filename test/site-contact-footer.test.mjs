import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";

describe("site footer contact", () => {
  it("matches baseline fixture without contact param", async () => {
    const { renderSiteFooterHtml } = await import("../components/site-footer.js");
    const expected = fs.readFileSync("test/fixtures/site-footer-index-baseline.txt", "utf8");
    assert.equal(renderSiteFooterHtml("index", true), expected);
  });

  it("wraps phone display in bdi when contact applied", async () => {
    const { renderSiteFooterHtml } = await import("../components/site-footer.js");
    const { SITE_CONTACT_DEFAULTS } = await import("../lib/site-settings/defaults.ts");
    const html = renderSiteFooterHtml("team", false, { contact: SITE_CONTACT_DEFAULTS });
    assert.match(html, /<bdi dir="ltr">/);
    assert.doesNotMatch(html, /callto:/);
  });
});