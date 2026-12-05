import test from "node:test";
import assert from "node:assert/strict";
import { attachmentContentDisposition } from "../lib/http/content-disposition.ts";

test("encodes quotes and parens in filename*", () => {
  const h = attachmentContentDisposition('فایل "تست" (1).zip');
  assert.match(h, /filename=/);
  assert.match(h, /filename\*=UTF-8''/);
  const m = h.match(/filename="([^"]*)"/);
  assert.ok(m);
  assert.doesNotMatch(m[1], /["\\]/);
  assert.match(h, /filename\*=UTF-8''/);
  assert.match(h, /%22|%28|%29|\*/);
});