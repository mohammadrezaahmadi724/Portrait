import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { it } from "node:test";

it("verifyTemplateActivationFromRows matches DB-shaped row lookup", async () => {
  const { verifyTemplateActivationFromRows } = await import(
    "../lib/template-activation/verify-core.ts"
  );
  const token = "live-token";
  const hash = createHash("sha256").update(token).digest("hex");
  assert.equal(typeof verifyTemplateActivationFromRows, "function");
  const r = verifyTemplateActivationFromRows({
    domain: "Example.COM",
    token,
    templateProductId: "tpl-9",
    moduleEnabled: true,
    rows: [
      {
        domain: "example.com",
        tokenHash: hash,
        templateProductId: "tpl-9",
        active: true,
      },
    ],
  });
  assert.equal(r.valid, true);
});