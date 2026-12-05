import assert from "node:assert/strict";
import test from "node:test";

test("csv injection neutralize", async () => {
  const { neutralizeCsvInjectionCell } = await import("../lib/export/csv-utf8-bom.ts");
  assert.equal(neutralizeCsvInjectionCell("=cmd"), "'=cmd");
  assert.equal(neutralizeCsvInjectionCell("\tabc"), "'\tabc");
});