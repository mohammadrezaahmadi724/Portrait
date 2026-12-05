import test from "node:test";
import assert from "node:assert/strict";
import { tocFromArticleHtml } from "../lib/content/article-toc.ts";

test("toc from h2 h3", () => {
  const toc = tocFromArticleHtml("<p>x</p><h2>عنوان</h2><h3>زیر</h3>");
  assert.equal(toc.length, 2);
  assert.equal(toc[0].level, 2);
});