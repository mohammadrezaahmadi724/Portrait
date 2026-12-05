import { enqueueJob } from "../queue/internal-queue";
import { CANCEL_STALE_ORDERS_JOB } from "./cancel-stale-orders";
import { PAYMENT_RECONCILE_JOB } from "./payment-reconcile";
import { RATE_LIMIT_CLEANUP_JOB } from "./rate-limit-cleanup";
import { SHOP_OPEN_PRICE_CHECK_JOB } from "./shop-queue-handlers";
import { enqueueShopWeeklyTehranOpenCheck } from "./shop-weekly-tehran";

const TELEGRAM_UPDATES_CLEANUP = "telegram_processed_updates_cleanup";

function windowKey(prefix: string, windowMs: number) {
  const slot = Math.floor(Date.now() / windowMs);
  return `${prefix}:${slot}`;
}

export async function ensureRecurringJobs() {
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  await enqueueJob(CANCEL_STALE_ORDERS_JOB, {}, new Date(), windowKey("cancel_stale", hour));
  await enqueueJob(PAYMENT_RECONCILE_JOB, {}, new Date(), windowKey("payment_reconcile", hour));
  await enqueueJob(RATE_LIMIT_CLEANUP_JOB, {}, new Date(), windowKey("rate_limit_cleanup", day));
  await enqueueJob(
    TELEGRAM_UPDATES_CLEANUP,
    {},
    new Date(),
    windowKey("telegram_cleanup", day)
  );
  await enqueueShopWeeklyTehranOpenCheck(SHOP_OPEN_PRICE_CHECK_JOB, windowKey("shop_weekly_tehran", hour));
  await enqueueJob("sms_outbox_process", {}, new Date(), windowKey("sms_outbox", hour));
  await enqueueJob("email_outbox_process", {}, new Date(), windowKey("email_outbox", hour));
}

export { TELEGRAM_UPDATES_CLEANUP };