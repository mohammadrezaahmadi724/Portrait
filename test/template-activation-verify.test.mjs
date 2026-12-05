import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

test("template verify route has no session-required gate", () => {
  const src = fs.readFileSync(
    new URL("../app/api/template-activation/verify/route.ts", import.meta.url),
    "utf8"
  );
  assert.equal(/session required/i.test(src), false);
  assert.equal(src.includes("readSessionFromCookies"), false);
  assert.ok(src.includes("template_verify_token"));
});