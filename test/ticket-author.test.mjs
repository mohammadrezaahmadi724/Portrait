import assert from "node:assert/strict";
import test from "node:test";

test("ticket message author label", async () => {
  const { ticketMessageAuthorLabel } = await import("../lib/tickets/author-label.ts");
  assert.equal(ticketMessageAuthorLabel("u1", "u1"), "شما");
  assert.equal(ticketMessageAuthorLabel("staff", "u1"), "پشتیبانی");
});