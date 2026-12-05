import { claimNextJob, completeJob, failJob, requeueJobModuleDisabled } from "../queue/internal-queue";
import {
  DAILY_REPORT_JOB_TYPE,
  runDailyUserStaffReport,
} from "./daily-user-staff-report";
import {
  BOT_PRICE_UPDATE_JOB,
  CHANNEL_PUBLISH_JOB,
  runBotPriceUpdate,
  runChannelPublish,
  runShopOpenPriceCheck,
  runSubscriptionExpiryReminder,
  SHOP_OPEN_PRICE_CHECK_JOB,
} from "./shop-queue-handlers";
import { SUBSCRIPTION_EXPIRY_JOB } from "../subscriptions/lifecycle";
import { POST_ORDER_PAID_JOB } from "./post-payment";
import { runPostOrderPaid } from "./fulfill-order";
import { isModuleEnabled } from "../modules/registry";
import { PAYMENT_RECONCILE_JOB, runPaymentReconcile } from "./payment-reconcile";
import {
  CANCEL_STALE_ORDERS_JOB,
  runCancelStalePendingOrders,
} from "./cancel-stale-orders";
import { RATE_LIMIT_CLEANUP_JOB, runRateLimitCleanup } from "./rate-limit-cleanup";
import { TELEGRAM_UPDATE_JOB } from "../telegram/queue";
import { TELEGRAM_UPDATES_CLEANUP } from "./ensure-recurring";

const JOB_MODULES: Record<string, string> = {
  daily_user_staff_report: "reports",
  subscription_expiry_reminder: "store",
  shop_open_price_check: "price_check_policy",
  bot_price_update: "messenger_bots",
  channel_publish: "messenger_bots",
  post_order_paid: "store",
  payment_reconcile: "payments",
  cancel_stale_pending_orders: "store",
  telegram_update: "messenger_bots",
  telegram_processed_updates_cleanup: "messenger_bots",
  partner_webhook_deliver: "partner_webhooks",
  sms_outbox_process: "sms",
  email_outbox_process: "email_marketing",
  manual_refund_queue: "payments",
  sms_credit_stop_alert: "sms",
};

export async function processQueueBatch(workerId: string, limit = 5) {
  const results: { id: string; jobType: string; ok: boolean }[] = [];
  for (let i = 0; i < limit; i++) {
    const job = await claimNextJob(workerId);
    if (!job) {
      break;
    }
    try {
      const moduleKey = JOB_MODULES[job.jobType];
      if (moduleKey && !(await isModuleEnabled(moduleKey))) {
        await requeueJobModuleDisabled(job.id);
        results.push({ id: job.id, jobType: job.jobType, ok: false });
        continue;
      }
      if (job.jobType === DAILY_REPORT_JOB_TYPE) {
        const reportDate =
          (job.payload as { reportDate?: string }).reportDate ??
          new Date().toISOString().slice(0, 10);
        const out = await runDailyUserStaffReport(reportDate);
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === SUBSCRIPTION_EXPIRY_JOB) {
        const out = await runSubscriptionExpiryReminder(
          job.payload as { subscriptionId?: string }
        );
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === SHOP_OPEN_PRICE_CHECK_JOB) {
        const out = await runShopOpenPriceCheck();
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === BOT_PRICE_UPDATE_JOB) {
        await runBotPriceUpdate();
      } else if (job.jobType === CHANNEL_PUBLISH_JOB) {
        await runChannelPublish(job.payload as { queueId?: string });
      } else if (job.jobType === POST_ORDER_PAID_JOB) {
        const out = await runPostOrderPaid(
          String((job.payload as { orderId?: string }).orderId ?? "")
        );
        if (!out.ok) {
          if (out.message === "wallet_module_disabled") {
            await requeueJobModuleDisabled(job.id);
            results.push({ id: job.id, jobType: job.jobType, ok: false });
            continue;
          }
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === PAYMENT_RECONCILE_JOB) {
        const out = await runPaymentReconcile();
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === CANCEL_STALE_ORDERS_JOB) {
        const out = await runCancelStalePendingOrders();
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === RATE_LIMIT_CLEANUP_JOB) {
        const out = await runRateLimitCleanup();
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === TELEGRAM_UPDATE_JOB) {
        const { processTelegramUpdateJob } = await import("../telegram/process-update");
        await processTelegramUpdateJob(job.payload as { update?: unknown });
      } else if (job.jobType === TELEGRAM_UPDATES_CLEANUP) {
        const { runTelegramProcessedUpdatesCleanup } = await import(
          "../telegram/processed-cleanup"
        );
        await runTelegramProcessedUpdatesCleanup();
      } else if (job.jobType === "partner_webhook_deliver") {
        const { runPartnerWebhookDeliver } = await import("./partner-webhook-job");
        const out = await runPartnerWebhookDeliver(
          job.payload as { partnerId?: string; event?: string; payload?: unknown; attempt?: number },
          job.id
        );
        if (!out.ok && out.retryMs) {
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
        if (!out.ok) {
          await failJob(job.id, out.message);
          results.push({ id: job.id, jobType: job.jobType, ok: false });
          continue;
        }
      } else if (job.jobType === "email_outbox_process") {
        const { runEmailOutboxBatch } = await import("../email/process-outbox");
        await runEmailOutboxBatch();
      } else if (job.jobType === "sms_outbox_process") {
        const { runSmsOutboxBatch } = await import("./sms-process-outbox");
        await runSmsOutboxBatch();
      } else if (job.jobType === "manual_refund_queue") {
        /* ثبت صف = پیگیری دستی؛ بدون session ادمین در worker */
      } else if (job.jobType === "sms_credit_stop_alert") {
        const db = (await import("../../db/client")).getDb();
        if (db) {
          const { notificationOutbox } = await import("../../db/schema");
          await db.insert(notificationOutbox).values({
            channel: "email",
            recipient: process.env.ADMIN_ALERT_EMAIL ?? "admin@localhost",
            subject: "sms.ir credit stop",
            body: String((job.payload as { error?: string }).error ?? ""),
            status: "queued",
            metadata: { send: false },
          });
        }
      }
      await completeJob(job.id);
      results.push({ id: job.id, jobType: job.jobType, ok: true });
    } catch (e) {
      await failJob(job.id, e instanceof Error ? e.message : "unknown");
      results.push({ id: job.id, jobType: job.jobType, ok: false });
    }
  }
  return results;
}