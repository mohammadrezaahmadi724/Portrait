import test from "node:test";
import assert from "node:assert/strict";
import { clientIpFromForwardedList } from "../lib/http/client-ip.ts";

test("xff hops selects client ip (spoof, real)", () => {
  const xff = "203.0.113.9, 198.51.100.2";
  assert.equal(clientIpFromForwardedList(xff, 1), "198.51.100.2");
  assert.equal(clientIpFromForwardedList(xff, 2), "203.0.113.9");
});