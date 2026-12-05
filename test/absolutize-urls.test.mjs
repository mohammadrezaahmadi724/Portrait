import test from "node:test";
import assert from "node:assert/strict";
import { absolutizeRelativeUrlsInHtml } from "../lib/portrait-chrome/absolutize-urls.ts";

test("absolutize href src and data-background", () => {
  const html =
    '<a href="assets/x.css"></a><img src="img/a.png"/><motion data-background="bg.jpg">';
  const out = absolutizeRelativeUrlsInHtml(html);
  assert.match(out, /href="\/assets\/x\.css"/);
  assert.match(out, /src="\/img\/a\.png"/);
  assert.match(out, /data-background="\/bg\.jpg"/);
});