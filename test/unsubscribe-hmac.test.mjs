import assert from "node:assert/strict";
import test from "node:test";

test("unsubscribe hmac token deterministic", async () => {
  const prev = process.env.EMAIL_UNSUBSCRIBE_HMAC_KEY;
  process.env.EMAIL_UNSUBSCRIBE_HMAC_KEY = "test-key";
  const { mintEmailUnsubscribeToken, unsubscribeTokenMatchesStored } = await import(
    "../lib/email/unsubscribe-token.ts"
  );
  const t1 = mintEmailUnsubscribeToken("sub-id", "a@b.com");
  const t2 = mintEmailUnsubscribeToken("sub-id", "a@b.com");
  assert.equal(t1, t2);
  const { hashEmailUnsubscribeToken } = await import("../lib/email/unsubscribe-token.ts");
  assert.equal(unsubscribeTokenMatchesStored(t1, hashEmailUnsubscribeToken(t1)), true);
  process.env.EMAIL_UNSUBSCRIBE_HMAC_KEY = prev;
});