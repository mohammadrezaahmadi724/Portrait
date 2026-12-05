import assert from "node:assert/strict";
import test from "node:test";

test("sanitize email header strips CR LF", async () => {
  const { sanitizeEmailHeaderValue, isValidEmailAddress } = await import(
    "../lib/email/email-address.ts"
  );
  assert.equal(sanitizeEmailHeaderValue("hello\r\nBcc: evil@test.com"), "hello Bcc: evil@test.com");
  assert.equal(isValidEmailAddress("bad\n@test.com"), false);
  assert.equal(isValidEmailAddress("ok@example.com"), true);
});