import assert from "node:assert/strict";
import { describe, it } from "node:test";
import crypto from "node:crypto";

describe("normalizeNextPageHtml", () => {
  it("strips volatile next markers", async () => {
    const { normalizeNextPageHtml, normalizedRegionSha256 } = await import(
      "../lib/html/normalize-next-html.ts"
    );
    const a = `<html><script id="_R_">self.__next_r="aaa"</script><main>x</main></html>`;
    const b = `<html><script id="_R_">self.__next_r="bbb"</script><main>x</main></html>`;
    const ha = normalizedRegionSha256(a, (s) =>
      crypto.createHash("sha256").update(s).digest("hex").toUpperCase()
    );
    const hb = normalizedRegionSha256(b, (s) =>
      crypto.createHash("sha256").update(s).digest("hex").toUpperCase()
    );
    assert.equal(ha.full, hb.full);
    assert.equal(normalizeNextPageHtml(a).includes("__next_r=\"bbb\""), false);
  });
});