export type SiteContact = {
  email: string;
  address: string;
  phoneDisplay: string;
  phoneLink: string;
};

/** مقادیر واقعی مدیر پروژه؛ در نبود DB/ماژول برای خروجی قطعی هش استفاده می‌شوند. */
export const SITE_CONTACT_DEFAULTS: SiteContact = {
  email: "info@Portraitads.ir",
  address: "ایران قزوین",
  phoneDisplay: "(98) 912 083 5424",
  phoneLink: "tel:+989120835424",
};