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

describe("verifyTemplateActivationCore", () => {
  it("valid when row matches hash", async () => {
    const { verifyTemplateActivationCore } = await import(
      "../lib/template-activation/verify-core.ts"
    );
    const { hashActivationToken } = await import("../lib/template-activation/token-hash.ts");
    const token = "abc";
    const r = verifyTemplateActivationCore({
      domain: "Example.com",
      token,
      templateProductId: "tpl-1",
      moduleEnabled: true,
      rows: [
        {
          domain: "example.com",
          tokenHash: hashActivationToken(token),
          templateProductId: "tpl-1",
          active: true,
        },
      ],
    });
    assert.equal(r.valid, true);
  });

  it("invalid when token hash mismatch", async () => {
    const { verifyTemplateActivationCore } = await import(
      "../lib/template-activation/verify-core.ts"
    );
    const r = verifyTemplateActivationCore({
      domain: "site.ir",
      token: "wrong",
      templateProductId: "tpl-1",
      moduleEnabled: true,
      rows: [
        {
          domain: "site.ir",
          tokenHash: "deadbeef",
          templateProductId: "tpl-1",
          active: true,
        },
      ],
    });
    assert.equal(r.valid, false);
  });

  it("invalid when module disabled", async () => {
    const { verifyTemplateActivationCore } = await import(
      "../lib/template-activation/verify-core.ts"
    );
    const r = verifyTemplateActivationCore({
      domain: "x.com",
      token: "t",
      templateProductId: "p",
      moduleEnabled: false,
      rows: [],
    });
    assert.equal(r.valid, false);
    assert.equal(r.reason, "module disabled");
  });
});