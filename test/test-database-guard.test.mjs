import assert from "node:assert/strict";
import test from "node:test";

test("isTestDatabaseUrl rejects query-string _test trick", async () => {
  const { isTestDatabaseUrl } = await import("../lib/db/test-database-guard.ts");
  assert.equal(
    isTestDatabaseUrl("postgresql://user:secret_test@localhost:5432/portrait_n15?application_name=x_test"),
    false
  );
  assert.equal(isTestDatabaseUrl("postgresql://user:pass@localhost:5432/portrait_test"), true);
});