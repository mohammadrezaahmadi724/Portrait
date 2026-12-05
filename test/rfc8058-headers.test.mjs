import assert from "node:assert/strict";
import test from "node:test";

test("RFC 8058 list-unsubscribe headers", async () => {
  const { listUnsubscribeHeaders } = await import("../lib/email/list-unsubscribe-headers.ts");
  const h = listUnsubscribeHeaders("https://example.com/unsub/token");
  assert.match(h["List-Unsubscribe"], /^</);
  assert.equal(h["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
});