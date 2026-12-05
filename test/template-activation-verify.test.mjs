import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";

describe("hashActivationToken", () => {
  it("matches sha256 hex", async () => {
    const { hashActivationToken } = await import("../lib/template-activation/token-hash.ts");
    const tok = "sample-token";
    assert.equal(
      hashActivationToken(tok),
      createHash("sha256").update(tok).digest("hex")
    );
  });
});
