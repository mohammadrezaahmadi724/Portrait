import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("reconcile candidates include expired", async () => {
  const { ZARINPAL_OPEN_PAYMENT_STATUSES } = await import(
    "../lib/payments/zarinpal-open-statuses.ts"
  );
  assert.ok(ZARINPAL_OPEN_PAYMENT_STATUSES.includes("expired"));
});

test("payment-reconcile-verify uses ZARINPAL_OPEN_PAYMENT_STATUSES in source", () => {
  const src = fs.readFileSync(
    path.join(root, "lib/payments/payment-reconcile-verify.ts"),
    "utf8"
  );
  assert.match(src, /zarinpalReconcileCandidateStatuses/);
  assert.match(src, /ZARINPAL_OPEN_PAYMENT_STATUSES/);
  assert.match(src, /inArray\(shopPayments\.status, zarinpalReconcileCandidateStatuses\(\)\)/);
});