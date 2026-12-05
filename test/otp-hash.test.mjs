import assert from "node:assert/strict";
import test from "node:test";

test("otp code hmac hash deterministic", async () => {
  const prev = process.env.OTP_HMAC_KEY;
  process.env.OTP_HMAC_KEY = "test-otp-key";
  const { hashOtpCode, otpCodeMatchesStored } = await import("../lib/auth/otp/hash.ts");
  const h1 = hashOtpCode("123456", "a@b.com", "login");
  const h2 = hashOtpCode("123456", "a@b.com", "login");
  assert.equal(h1, h2);
  assert.equal(otpCodeMatchesStored("123456", "a@b.com", "login", h1), true);
  assert.equal(otpCodeMatchesStored("000000", "a@b.com", "login", h1), false);
  process.env.OTP_HMAC_KEY = prev;
});