export type PanelNavItem = {
  href: string;
  label: string;
  /** Show link when any listed module is enabled. */
  moduleKeys: string[];
  section: PanelNavSection;
};

export const PANEL_NAV_SECTIONS = [
  "هسته",
  "سایت عمومی",
  "CMS",
  "فروش و پرداخت",
  "ارتباطات",
  "یکپارچه‌سازی",
  "سیستم",
] as const;

export type PanelNavSection = (typeof PANEL_NAV_SECTIONS)[number];

export const PANEL_NAV: PanelNavItem[] = [
  { href: "/panel", label: "داشبورد", moduleKeys: ["auth_temp"], section: "هسته" },
  { href: "/panel/modules", label: "ماژول‌ها", moduleKeys: ["auth_temp"], section: "هسته" },
  { href: "/panel/users", label: "کاربران", moduleKeys: ["customers_staff"], section: "هسته" },
  { href: "/panel/audit", label: "ممیزی CSV", moduleKeys: ["audit_log"], section: "هسته" },

  { href: "/panel/settings", label: "تنظیمات سایت", moduleKeys: ["site_settings"], section: "سایت عمومی" },
  { href: "/panel/settings/font", label: "فونت سایت", moduleKeys: ["site_settings"], section: "سایت عمومی" },
  { href: "/panel/settings/otp", label: "OTP", moduleKeys: ["auth_otp", "sms_login_otp"], section: "سایت عمومی" },
  { href: "/panel/settings/captcha", label: "کپچا", moduleKeys: ["captcha"], section: "سایت عمومی" },
  { href: "/panel/contact-messages", label: "پیام تماس", moduleKeys: ["contact_form"], section: "سایت عمومی" },
  { href: "/panel/cms/site-pages", label: "صفحه‌های HTML/سایت", moduleKeys: ["cms_site_pages"], section: "سایت عمومی" },
  { href: "/panel/cms/menu", label: "منوی هدر", moduleKeys: ["site_menu"], section: "سایت عمومی" },

  { href: "/panel/cms/pages", label: "صفحات CMS", moduleKeys: ["cms_pages"], section: "CMS" },
  { href: "/panel/articles", label: "مقالات", moduleKeys: ["cms_articles"], section: "CMS" },
  { href: "/panel/cms/projects", label: "پروژه‌ها", moduleKeys: ["cms_projects"], section: "CMS" },
  { href: "/panel/seo/redirects", label: "ریدایرکت SEO", moduleKeys: ["seo_cms"], section: "CMS" },
  { href: "/panel/ai", label: "تنظیمات AI", moduleKeys: ["ai_settings"], section: "CMS" },

  { href: "/panel/store", label: "کاتالوگ فروشگاه", moduleKeys: ["store"], section: "فروش و پرداخت" },
  { href: "/panel/subscriptions", label: "اشتراک‌ها (ادمین)", moduleKeys: ["store"], section: "فروش و پرداخت" },
  { href: "/panel/payments", label: "پرداخت‌ها", moduleKeys: ["payments", "zarinpal_reverse"], section: "فروش و پرداخت" },
  { href: "/panel/refunds", label: "بازپرداخت دستی", moduleKeys: ["payments"], section: "فروش و پرداخت" },
  { href: "/panel/fulfillment", label: "تحویل دستی", moduleKeys: ["manual_fulfillment_ops"], section: "فروش و پرداخت" },
  {
    href: "/panel/modules",
    label: "کیف پول / نرخ ارز / …",
    moduleKeys: ["wallet", "fx_reference_rates", "price_check_policy", "secure_delivery", "spotplayer"],
    section: "فروش و پرداخت",
  },

  { href: "/panel/sms", label: "پیامک sms.ir", moduleKeys: ["sms"], section: "ارتباطات" },
  { href: "/panel/tickets", label: "تیکت پشتیبانی", moduleKeys: ["tickets"], section: "ارتباطات" },
  {
    href: "/panel/reports",
    label: "گزارش و ایمیل",
    moduleKeys: ["reports", "email_marketing", "email_transactional"],
    section: "ارتباطات",
  },

  { href: "/panel/partner", label: "API شریک", moduleKeys: ["partner_api", "partner_webhooks", "template_activation_token"], section: "یکپارچه‌سازی" },
  { href: "/panel/bots", label: "ربات و کانال", moduleKeys: ["messenger_bots"], section: "یکپارچه‌سازی" },
  {
    href: "/panel/modules",
    label: "درخواست پروژه (ماژول)",
    moduleKeys: ["request_engine"],
    section: "یکپارچه‌سازی",
  },
  {
    href: "/panel/modules",
    label: "پنل مشتری (ماژول)",
    moduleKeys: ["customer_portal"],
    section: "یکپارچه‌سازی",
  },

  { href: "/panel/ops", label: "عملیات و کش", moduleKeys: ["ops_dashboard", "cache"], section: "سیستم" },
  { href: "/panel/queue", label: "صف و cron", moduleKeys: ["queue_cron"], section: "سیستم" },
];

export function panelNavVisibleItems(enabled: Set<string>): PanelNavItem[] {
  return PANEL_NAV.filter((item) => item.moduleKeys.some((k) => enabled.has(k)));
}

export function panelNavBySection(enabled: Set<string>): Map<PanelNavSection, PanelNavItem[]> {
  const map = new Map<PanelNavSection, PanelNavItem[]>();
  for (const section of PANEL_NAV_SECTIONS) {
    map.set(section, []);
  }
  for (const item of panelNavVisibleItems(enabled)) {
    map.get(item.section)!.push(item);
  }
  return map;
}