import { isModuleEnabled, listModules } from "../modules/registry";

const ALWAYS_REQUIRED = ["DATABASE_URL", "SESSION_SECRET"] as const;

/** کلید env برای ماژول‌های روشن — هر کلید با فایل خواننده در کد هم‌نام است. */
const MODULE_ENV: Record<string, readonly string[]> = {
  payments: ["ZARINPAL_MERCHANT_ID"],
  email_transactional: ["SMTP_URL", "EMAIL_FROM"],
  email_marketing: ["EMAIL_UNSUBSCRIBE_HMAC_KEY"],
  queue_cron: ["CRON_SECRET"],
  sms: ["SMS_IR_API_KEY"],
  secure_delivery: ["DELIVERY_FIELD_ENCRYPTION_KEY"],
  messenger_bots: ["BOT_TOKEN_ENCRYPTION_KEY"],
  template_activation_token: ["TEMPLATE_TOKEN_ENCRYPTION_KEY"],
  store: ["DOWNLOAD_SIGNING_SECRET"],
  partner_webhooks: ["PARTNER_WEBHOOK_SECRET_ENCRYPTION_KEY"],
};

export type EnvValidationResult = {
  missingRequired: string[];
  missingOptional: string[];
};

function envPresent(key: string): boolean {
  const v = process.env[key];
  return Boolean(v && String(v).trim());
}

export async function collectEnvValidationIssues(): Promise<EnvValidationResult> {
  const missingRequired: string[] = [];
  const missingOptional: string[] = [];

  for (const key of ALWAYS_REQUIRED) {
    if (!envPresent(key)) missingRequired.push(key);
  }

  const modules = await listModules();
  for (const mod of modules) {
    if (!mod.enabled) continue;
    const keys = MODULE_ENV[mod.key];
    if (!keys) continue;
    for (const key of keys) {
      if (!envPresent(key)) missingRequired.push(`${key} (${mod.key})`);
    }
  }

  if ((await isModuleEnabled("auth_otp")) && !envPresent("OTP_HMAC_KEY")) {
    missingRequired.push("OTP_HMAC_KEY (auth_otp)");
  }

  if ((await isModuleEnabled("captcha")) && !envPresent("ALTCHA_HMAC_SECRET")) {
    missingRequired.push("ALTCHA_HMAC_SECRET (captcha)");
  }

  const optionalHints = [
    "REDIS_URL",
    "TRUST_PROXY",
    "TRUST_PROXY_HOPS",
    "SITE_URL",
    "ADMIN_ALERT_EMAIL",
    "SMS_IR_LINE_NUMBER",
    "TELEGRAM_BOT_TOKEN",
  ] as const;
  for (const key of optionalHints) {
    if (!envPresent(key)) missingOptional.push(key);
  }

  return { missingRequired, missingOptional };
}

export async function logEnvValidationOnBoot(): Promise<void> {
  const issues = await collectEnvValidationIssues();
  for (const key of issues.missingRequired) {
    console.warn(`[portrait] env ناقص (الزامی): ${key}`);
  }
}