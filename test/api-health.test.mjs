import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("health liveness", () => {
  it("in-memory rate limit allows first request", async () => {
    const { checkInMemoryRateLimit, __resetLivenessRateLimitForTests } = await import(
      "../lib/api/liveness-rate-limit.ts"
    );
    __resetLivenessRateLimitForTests();
    assert.equal(checkInMemoryRateLimit("health_liveness", 5, 60_000), true);
  });
});

describe("readiness evaluation", () => {
  it("cron bearer authorization", async () => {
    const { cronBearerAuthorized } = await import("../lib/api/cron-auth.ts");
    const req = new Request("http://x/", {
      headers: { authorization: "Bearer secret-1" },
    });
    assert.equal(cronBearerAuthorized(req, "secret-1"), true);
    assert.equal(cronBearerAuthorized(req, "other"), false);
  });
});