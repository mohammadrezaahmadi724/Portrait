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
    key: "cms_site_pages",
    label: "صفحات عمومی سایت",
    description: "مهاجرت HTML به Next با بخش‌های ساختاری؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "site_settings",
    label: "تنظیمات سایت",
    description: "تماس و اطلاعات عمومی فوتر؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "site_menu",
    label: "منوی هدر",
    description: "ویرایشگر مگامنو؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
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
    description: "کاتالوگ، اشتراک، دانلود، ساعات فروش، /portrait-shop.",
    defaultEnabled: false,
  },
  {
    key: "payments",
    label: "پرداخت",
    description: "لایه درگاه و callback idempotent.",
    defaultEnabled: false,
  },
  {
    key: "wallet",
    label: "کیف پول",
    description: "دفتر تراکنش؛ موجودی منفی ممنوع.",
    defaultEnabled: false,
  },
  {
    key: "customer_portal",
    label: "پنل مشتری",
    description: "سفارش، اشتراک، دانلود، کیف پول، تیکت، توکن.",
    defaultEnabled: false,
  },
  {
    key: "tickets",
    label: "تیکت",
    description: "دپارتمان، پرسنل، محصول با پشتیبانی.",
    defaultEnabled: false,
  },
  {
    key: "partner_api",
    label: "API شریک",
    description: "/api/v1 محصول و سفارش.",
    defaultEnabled: false,
  },
  {
    key: "request_engine",
    label: "درخواست پروژه و محتوا",
    description: "یک موتور؛ فرم عمومی و پیگیری.",
    defaultEnabled: false,
  },
  {
    key: "template_activation_token",
    label: "توکن فعال‌سازی قالب",
    description: "دامنه + خرید قالب.",
    defaultEnabled: false,
  },
  {
    key: "spotplayer",
    label: "SpotPlayer",
    description: "لایسنس دوره — adapter خاموش.",
    defaultEnabled: false,
  },
  {
    key: "messenger_bots",
    label: "ربات و کانال",
    description: "تلگرام/بله/روبیکا/ایتا؛ send:false تا مستند.",
    defaultEnabled: false,
  },
  {
    key: "price_check_policy",
    label: "قیمت مرجع و باز شدن فروش",
    description: "جزئیات سیاست هنوز تأیید نشده.",
    defaultEnabled: false,
  },
  {
    key: "zarinpal_reverse",
    label: "بازگشت وجه زرین‌پال",
    description: "نیازمند تصمیم — reverse رسمی؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "manual_fulfillment_ops",
    label: "تحویل دستی اپراتور",
    description: "صف تحویل sim/gift/virtual/ai.",
    defaultEnabled: false,
  },
  {
    key: "secure_delivery",
    label: "تحویل امن محرمانه",
    description: "AES-GCM نمایش یک‌باره.",
    defaultEnabled: false,
  },
  {
    key: "fx_reference_rates",
    label: "نرخ مرجع ارز",
    description: "adapterها خاموش بدون منبع.",
    defaultEnabled: false,
  },
  {
    key: "partner_webhooks",
    label: "وب‌هوک شریک",
    description: "HMAC خروجی partner.",
    defaultEnabled: false,
  },
  {
    key: "sms",
    label: "پیامک sms.ir",
    description: "OTP و اطلاع‌رسانی؛ ارسال واقعی با SMS_IR_SEND_ENABLED.",
    defaultEnabled: false,
  },
  {
    key: "email_marketing",
    label: "ایمیل مارکتینگ",
    description: "مشترکان، کمپین، outbox؛ آداپتور SMTP خاموش.",
    defaultEnabled: false,
  },
  {
    key: "email_transactional",
    label: "ایمیل تراکنشی",
    description: "رسید، تأیید اشتراک؛ مستقل از مارکتینگ.",
    defaultEnabled: false,
  },
  {
    key: "ops_dashboard",
    label: "داشبورد عملیات",
    description: "صف، outbox، jobهای failed.",
    defaultEnabled: false,
  },
  {
    key: "audit_log",
    label: "ممیزی و خروجی CSV",
    description: "نمایشگر audit و export ادمین.",
    defaultEnabled: false,
  },
  {
    key: "sms_login_otp",
    label: "ورود OTP پیامکی",
    description: "نگاشت به auth_otp؛ این کلید legacy است.",
    defaultEnabled: false,
  },
  {
    key: "auth_otp",
    label: "OTP ایمیل و پیامک",
    description: "کدهای یک‌بارمصرف؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "captcha",
    label: "کپچا خودمیزبان",
    description: "فرم‌های عمومی و ورود؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "contact_form",
    label: "فرم تماس عمومی",
    description: "ذخیره پیام و پنل مدیریت؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
  {
    key: "cms_projects",
    label: "پروژه و نمونه‌کار",
    description: "CRUD پنل و نمایش جزئیات؛ پیش‌فرض خاموش.",
    defaultEnabled: false,
  },
];