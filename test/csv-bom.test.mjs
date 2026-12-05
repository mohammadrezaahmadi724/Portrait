import assert from "node:assert/strict";
import test from "node:test";

test("csv utf8 bom", async () => {
  const { toCsvUtf8Bom } = await import("../lib/export/csv-utf8-bom.ts");
  const csv = toCsvUtf8Bom(["a"], [["x"]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.match(csv, /^﻿a\r\nx/);
});