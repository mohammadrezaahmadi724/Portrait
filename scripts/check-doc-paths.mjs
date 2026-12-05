import fs from "fs";

const checks = [
  "docs/deploy/env.md",
  "docs/deploy/jobs.md",
  "docs/deploy/migrations.md",
  "docs/deploy/checklist.md",
  "docs/deploy/security-headers.md",
  "lib/jobs/fulfill-order.ts",
  "lib/jobs/payment-reconcile.ts",
  "lib/jobs/partner-webhook-job.ts",
  "lib/jobs/rate-limit-cleanup.ts",
  "lib/jobs/shop-weekly-tehran.ts",
  "lib/jobs/order-receipt-notify.ts",
  "lib/jobs/ensure-recurring.ts",
  "lib/jobs/sms-process-outbox.ts",
  "lib/jobs/process-queue.ts",
  "lib/email/process-outbox.ts",
];

let failed = 0;
for (const p of checks) {
  if (!fs.existsSync(p)) {
    console.error("MISSING", p);
    failed++;
  }
}
process.exit(failed ? 1 : 0);