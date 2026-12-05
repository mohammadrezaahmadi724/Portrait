import assert from "node:assert/strict";
import test from "node:test";

test("site font css empty for default pack", async () => {
  const { buildSiteFontCss } = await import("../lib/site-font/build-css.mjs");
  assert.equal(buildSiteFontCss("default"), "");
  assert.equal(buildSiteFontCss(""), "");
});

test("kalameh pack emits woff2 and persian digits in variables", async () => {
  const { buildSiteFontCss } = await import("../lib/site-font/build-css.mjs");
  const css = buildSiteFontCss("kalameh-fanum");
  assert.match(css, /KalamehWebFaNum-Regular\.woff2/);
  assert.match(css, /--font-body:/);
});