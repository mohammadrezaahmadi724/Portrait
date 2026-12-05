import assert from "node:assert/strict";
import test from "node:test";

test("validateCmsSectionData strips oversized intro", async () => {
  const { validateCmsSectionData } = await import("../lib/cms-site/validate-section.ts");
  const long = "x".repeat(9000);
  const r = validateCmsSectionData("contact", { intro: long });
  assert.equal(r.ok, true);
  assert.equal(r.data.intro.length, 8000);
});