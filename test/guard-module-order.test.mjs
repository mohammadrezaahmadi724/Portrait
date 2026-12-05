import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function bodyAfterExport(src, exportName) {
  const start = src.indexOf(`export async function ${exportName}`);
  assert.ok(start > 0, exportName);
  const end = src.indexOf("\nexport ", start + 1);
  return src.slice(start, end > 0 ? end : undefined);
}

test("guardPanelPage checks module before user", () => {
  const src = readFileSync(join(process.cwd(), "lib/panel/page-access.ts"), "utf8");
  const body = bodyAfterExport(src, "guardPanelPage");
  assert.ok(body.indexOf("isModuleEnabled") < body.indexOf("getPanelUser"));
});

test("guardCustomerPortal checks module before user", () => {
  const src = readFileSync(join(process.cwd(), "lib/panel/customer-access.ts"), "utf8");
  const body = bodyAfterExport(src, "guardCustomerPortal");
  assert.ok(body.indexOf("isModuleEnabled") < body.indexOf("getPanelUser"));
});