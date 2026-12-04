export type ModuleDefinition = {
  key: string;
  label: string;
  description: string;
  /** Modules built in this mission default on when DB seeds. */
  defaultEnabled: boolean;
};

export const PORTRAIT_MODULE_DEFINITIONS: ModuleDefinition[] = [
  {
    key: "auth_temp",
    label: "ورود موقت (نه قفل Auth نهایی)",
    description: "Session امضاشدهٔ داخلی؛ بدون NextAuth/Clerk.",
    defaultEnabled: true,
  },
  {
    key: "cms_pages",
    label: "CMS صفحه",
    description: "صفحات جدید تحت /portrait-cms/pages/؛ جایگزین HTML فعلی نیست.",
    defaultEnabled: true,
  },
  {
    key: "cms_articles",
    label: "مقالات CMS",
    description: "مقالات تحت /portrait-cms/articles/؛ blog.html دست نخورده.",
    defaultEnabled: true,
  },
  {
    key: "seo_cms",
    label: "سئو CMS",
    description: "متا، canonical، sitemap/robots CMS، ریدایرکت فقط جدول ادمین.",
    defaultEnabled: true,
  },
  {
    key: "ai_settings",
    label: "تنظیمات AI",
    description: "ذخیره تنظیمات و لاگ؛ ارائه‌دهنده خاموش.",
    defaultEnabled: true,
  },
  {
    key: "customers_staff",
    label: "مشتری و پرسنل",
    description: "کاربران با نقش admin/staff/customer.",
    defaultEnabled: true,
  },
  {
    key: "reports",
    label: "گزارش و بار",
    description: "گزارش روزانه از job؛ بار سرور هنوز سنجیده نشده.",
    defaultEnabled: true,
  },
  {
    key: "queue_cron",
    label: "صف و کرون",
    description: "صف داخلی قفل‌دار؛ ایمیل/SMS فقط صف.",
    defaultEnabled: true,
  },
  {
    key: "cache",
    label: "کش",
    description: "Redis اختیاری؛ وگرنه Postgres.",
    defaultEnabled: true,
  },
  {
    key: "store",
    label: "فروشگاه",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "payments",
    label: "پرداخت",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "wallet",
    label: "کیف پول",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "tickets",
    label: "تیکت",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "partner_api",
    label: "API شریک",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "template_activation_token",
    label: "توکن فعال‌سازی قالب",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "spotplayer",
    label: "SpotPlayer",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "messenger_bots",
    label: "ربات بله/تلگرام",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
  {
    key: "price_check_policy",
    label: "سیاست خطای قیمت",
    description: "خاموش — جای خالی.",
    defaultEnabled: false,
  },
];