import assert from "node:assert/strict";
import test from "node:test";

test("ticket message author label", () => {
  const ticketUserId = "u1";
  const label = (authorUserId, ticketUserId) =>
    authorUserId === ticketUserId ? "شما" : "پشتیبانی";
  assert.equal(label("u1", ticketUserId), "شما");
  assert.equal(label("staff", ticketUserId), "پشتیبانی");
});