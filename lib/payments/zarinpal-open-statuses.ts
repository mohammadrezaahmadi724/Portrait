/** وضعیت‌هایی که verify/callback می‌تواند به verified برساند */
export const ZARINPAL_OPEN_PAYMENT_STATUSES = [
  "initiated",
  "verify_pending",
  "failed",
  "expired",
] as const;

export type ZarinpalOpenPaymentStatus = (typeof ZARINPAL_OPEN_PAYMENT_STATUSES)[number];