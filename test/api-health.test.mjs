import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("/api/health", () => {
  it("returns JSON with modules list", async () => {
    const res = await fetch("http://localhost:3000/api/health");
    const body = await res.json();
    assert.ok([200, 503].includes(res.status));
    assert.equal(typeof body.ok, "boolean");
    assert.ok(Array.isArray(body.modules));
    assert.ok(body.database);
    assert.ok(body.env);
    assert.ok(res.headers.get("x-content-type-options"));
  });
});