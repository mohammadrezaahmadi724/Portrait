import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("safeErrorForLog", () => {
  it("masks email and database url", async () => {
    const { safeErrorForLog } = await import("../lib/log/safe-error-log.ts");
    const out = safeErrorForLog(new Error("fail smtp://user:pass@host db postgres://u:p@h/db"));
    assert.doesNotMatch(out, /pass@host/);
    assert.match(out, /\[smtp-url\]/);
  });
});