export type CustomerNavItem = {
  href: string;
  label: string;
  moduleKey: string;
};

/** moduleKey must match guard on the target page (hidden when module off). */
export const CUSTOMER_NAV: CustomerNavItem[] = [
  { href: "/panel/account", label: "خانه", moduleKey: "customer_portal" },
  { href: "/panel/account/orders", label: "سفارش‌ها", moduleKey: "store" },
  { href: "/panel/account/subscriptions", label: "اشتراک‌ها", moduleKey: "store" },
  { href: "/panel/account/downloads", label: "دانلودها", moduleKey: "store" },
  { href: "/panel/account/wallet", label: "کیف پول", moduleKey: "wallet" },
  { href: "/panel/account/tickets", label: "تیکت‌ها", moduleKey: "tickets" },
  { href: "/panel/account/notifications", label: "اعلان‌ها", moduleKey: "customer_portal" },
  { href: "/panel/account/usage", label: "مصرف من", moduleKey: "customer_portal" },
  { href: "/panel/account/tokens", label: "توکن‌ها", moduleKey: "customer_portal" },
  { href: "/panel/account/requests", label: "درخواست‌ها", moduleKey: "request_engine" },
  { href: "/panel/account/profile", label: "پروفایل", moduleKey: "customer_portal" },
  { href: "/panel/account/preferences", label: "ترجیحات", moduleKey: "customer_portal" },
];