import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("site footer contact", () => {
  it("byte-identical without contact param", async () => {
    const { renderSiteFooterHtml } = await import("../components/site-footer.js");
    const a = renderSiteFooterHtml("index", true);
    const b = renderSiteFooterHtml("index", true, undefined);
    assert.equal(a, b);
  });

  it("applies PM defaults with contact param", async () => {
    const { renderSiteFooterHtml } = await import("../components/site-footer.js");
    const { SITE_CONTACT_DEFAULTS } = await import("../lib/site-settings/defaults.ts");
    const html = renderSiteFooterHtml("team", false, { contact: SITE_CONTACT_DEFAULTS });
    assert.match(html, /info@Portraitads\.ir/);
    assert.match(html, /ایران قزوین/);
    assert.match(html, /tel:\+989120835424/);
    assert.doesNotMatch(html, /callto:/);
  });
});