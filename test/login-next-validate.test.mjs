import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("sanitizeLoginNextPath", () => {
  it("rejects open redirects", async () => {
    const { sanitizeLoginNextPath } = await import("../lib/auth/validate-login-next.ts");
    const origin = "http://localhost:3000";
    assert.equal(sanitizeLoginNextPath("/%5Cevil.com", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("/\\evil.com", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("//evil.com", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("https://evil.com/x", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("/panel\t/foo", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("/portrait-shop/cart", origin), "/portrait-shop/cart");
    assert.equal(sanitizeLoginNextPath("/panel?x=1", origin), "/panel?x=1");
    assert.equal(sanitizeLoginNextPath("/%2F%2Fevil.com", origin), "/panel");
    assert.equal(sanitizeLoginNextPath("/panel%0d%0aX", origin), "/panel");
  });
});