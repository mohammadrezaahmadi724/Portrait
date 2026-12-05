export type PanelNavItem = {
  href: string;
  label: string;
  moduleKey: string;
};

export const PANEL_NAV: PanelNavItem[] = [
  { href: "/panel", label: "داشبورد", moduleKey: "auth_temp" },
  { href: "/panel/settings", label: "تنظیمات", moduleKey: "site_settings" },
  { href: "/panel/settings/font", label: "فونت سایت", moduleKey: "site_settings" },
  { href: "/panel/settings/otp", label: "OTP", moduleKey: "auth_otp" },
  { href: "/panel/settings/captcha", label: "کپچا", moduleKey: "captcha" },
  { href: "/panel/contact-messages", label: "پیام تماس", moduleKey: "contact_form" },
  { href: "/panel/cms/site-pages", label: "صفحه‌های سایت", moduleKey: "cms_site_pages" },
  { href: "/panel/cms/menu", label: "منوی هدر", moduleKey: "site_menu" },
  { href: "/panel/cms/pages", label: "صفحات CMS", moduleKey: "cms_pages" },
  { href: "/panel/articles", label: "مقالات", moduleKey: "cms_articles" },
  { href: "/panel/seo/redirects", label: "ریدایرکت‌ها", moduleKey: "seo_cms" },
  { href: "/panel/ai", label: "AI", moduleKey: "ai_settings" },
  { href: "/panel/users", label: "کاربران", moduleKey: "customers_staff" },
  { href: "/panel/reports", label: "گزارش و بار", moduleKey: "reports" },
  { href: "/panel/ops", label: "عملیات", moduleKey: "ops_dashboard" },
  { href: "/panel/queue", label: "صف و اعلان", moduleKey: "queue_cron" },
  { href: "/panel/store", label: "فروشگاه", moduleKey: "store" },
  { href: "/panel/subscriptions", label: "اشتراک‌ها", moduleKey: "store" },
  { href: "/panel/refunds", label: "بازپرداخت دستی", moduleKey: "payments" },
  { href: "/panel/cms/projects", label: "پروژه‌ها", moduleKey: "cms_projects" },
  { href: "/panel/audit", label: "ممیزی", moduleKey: "audit_log" },
  { href: "/panel/tickets", label: "تیکت", moduleKey: "tickets" },
  { href: "/panel/partner", label: "API شریک", moduleKey: "partner_api" },
  { href: "/panel/bots", label: "ربات/کانال", moduleKey: "messenger_bots" },
  { href: "/panel/fulfillment", label: "تحویل", moduleKey: "store" },
  { href: "/panel/modules", label: "ماژول‌ها", moduleKey: "auth_temp" },
];