# functions.md — مأموریت ۲۳

| تابع | مسیر |
|------|------|
| `sendEmailViaSmtp` / `sendEmailTransactional` / `sendEmailMarketing` | `lib/email/smtp-adapter.ts` |
| `enqueueEmailOutbox` | `lib/email/enqueue-outbox.ts` |
| `runEmailOutboxBatch` | `lib/email/process-outbox.ts` |
| `confirmEmailSubscriber` | `app/api/email/confirm/route.ts` |
| `unsubscribeByTokenHash` | `app/api/email/unsubscribe/route.ts` |
| `computeUpgradeProration` | `lib/subscriptions/upgrade-proration.ts` |
| `applyUpgradeProrationToOrder` | `lib/subscriptions/apply-upgrade-checkout.ts` |
| `validateUpgradePaymentBeforeFulfill` | `lib/subscriptions/validate-upgrade-payment.ts` |
| `evaluatePanelPageAccess` / `evaluateCustomerPortalAccess` | `lib/panel/page-access-eval.ts` |
| `isPaymentTooOldForReconcile` | `lib/payments/reconcile-age.ts` |
| `reconcilePaymentRows` | `lib/payments/reconcile-payment-rows.ts` |
| `enqueueOrderReceiptNotifications` | `lib/jobs/order-receipt-notify.ts` |
| `setScheduleClosedByWeekly` | `lib/store/shop-sales.ts` |