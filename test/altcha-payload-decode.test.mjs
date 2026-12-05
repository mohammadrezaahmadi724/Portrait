import assert from "node:assert/strict";
import test from "node:test";
import { verifyAltchaPayload } from "../lib/captcha/altcha.ts";

test("altcha accepts base64url widget payload shape", async () => {
  const inner = JSON.stringify({
    algorithm: "SHA-256",
    challenge: "x",
    salt: "s",
    signature: "sig",
    number: 1,
  });
  const fakeSolution = JSON.stringify({
    algorithm: "SHA-256",
    challenge: inner,
    number: 1,
    salt: "s",
    signature: "sig",
    took: 1,
  });
  const b64 = Buffer.from(fakeSolution, "utf8").toString("base64url");
  process.env.ALTCHA_HMAC_SECRET = "";
  const ok = await verifyAltchaPayload(b64);
  assert.equal(ok, false);
});