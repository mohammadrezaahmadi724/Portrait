import assert from "node:assert/strict";
import test from "node:test";

test("mapSmsOutboxRow reads snake_case RETURNING", async () => {
  const { mapSmsOutboxRow } = await import("../lib/sms/map-outbox-row.ts");
  const row = mapSmsOutboxRow({
    id: "id-1",
    action_key: "auth_otp",
    mobile: "09120000000",
    parameters_json: { code: "1" },
    status: "sending",
    attempts: 1,
    run_after: "2026-01-01T00:00:00.000Z",
    locked_until: "2026-01-01T00:05:00.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  });
  assert.equal(row.actionKey, "auth_otp");
  assert.ok(row.lockedUntil instanceof Date);
});