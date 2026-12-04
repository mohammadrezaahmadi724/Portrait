/** Product kinds — one shop, many types */
export const PRODUCT_TYPES = [
  "service",
  "subscription",
  "downloadable",
  "course",
  "template",
  "ai_account",
  "premium_account",
  "sim_card",
  "gift_card",
  "virtual_number",
] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const ACCOUNT_DELIVERY_TYPES = ["prebuilt", "buyer_email_activation"] as const;
export type AccountDeliveryType = (typeof ACCOUNT_DELIVERY_TYPES)[number];

export const CURRENCIES = ["IRR", "USD"] as const;
export type ShopCurrency = (typeof CURRENCIES)[number];

export const ORDER_SOURCES = [
  "website",
  "partner_api",
  "telegram_bot",
  "bale_bot",
] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export const ORDER_STATUSES = [
  "draft",
  "pending_payment",
  "paid",
  "fulfillment",
  "completed",
  "cancelled",
  "failed",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "initiated",
  "redirected",
  "verified",
  "failed",
  "refunded",
] as const;

export const REQUEST_TYPES = ["project", "content_production"] as const;
export type ServiceRequestType = (typeof REQUEST_TYPES)[number];

export const FULFILLMENT_MODES = ["automatic", "staff_manual"] as const;