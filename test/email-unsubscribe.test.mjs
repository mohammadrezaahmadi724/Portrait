import assert from "node:assert/strict";
import test from "node:test";

test("unsubscribeByTokenHash without db", async () => {
  const { unsubscribeByTokenHashWithDb } = await import(
    "../lib/email/subscriber-token-ops.ts"
  );
  const out = await unsubscribeByTokenHashWithDb(null, {}, {}, "secret-token");
  assert.equal(out.ok, false);
  assert.equal(out.status, 503);
});

test("unsubscribeByTokenHash calls db update", async () => {
  const { unsubscribeByTokenHashWithDb } = await import(
    "../lib/email/subscriber-token-ops.ts"
  );
  let updated = false;
  const db = {
    update: () => ({
      set: () => ({
        where: async () => {
          updated = true;
        },
      }),
    }),
  };
  const out = await unsubscribeByTokenHashWithDb(db, {}, {}, "secret-token");
  assert.equal(out.ok, true);
  assert.equal(updated, true);
});

test("confirmEmailSubscriber without db", async () => {
  const { confirmEmailSubscriberWithDb } = await import(
    "../lib/email/subscriber-token-ops.ts"
  );
  const out = await confirmEmailSubscriberWithDb(null, {}, {}, {}, {}, "x");
  assert.equal(out.ok, false);
  assert.equal(out.status, 503);
});