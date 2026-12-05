import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fs from "node:fs";

describe("renew fulfill order", () => {
  it("inserts renewal row before renewSubscriptionInTx", () => {
    const src = fs.readFileSync("lib/jobs/fulfill-order.ts", "utf8");
    const insertIdx = src.indexOf("insert(shopSubscriptionRenewals)");
    assert.ok(insertIdx > 0);
    const block = src.slice(insertIdx, insertIdx + 800);
    assert.ok(block.indexOf("renewSubscriptionInTx") > block.indexOf("insert"));
    assert.match(src, /onConflictDoNothing/);
  });
});