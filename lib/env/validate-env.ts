import { isModuleEnabled, listModules } from "../modules/registry";

const ALWAYS_REQUIRED = ["DATABASE_URL", "SESSION_SECRET"] as const;

const MODULE_ENV: Record<string, readonly string[]> = {
  payments: ["ZARINPAL_MERCHANT_ID"],
  email_transactional: ["SMTP_URL", "EMAIL_FROM"],
  email_marketing: ["EMAIL_UNSUBSCRIBE_HMAC_KEY"],
  queue_cron: ["CRON_SECRET"],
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

  if ((await isModuleEnabled("email_marketing")) && !envPresent("EMAIL_UNSUBSCRIBE_HMAC_KEY")) {
    if (!missingRequired.includes("EMAIL_UNSUBSCRIBE_HMAC_KEY")) {
      missingRequired.push("EMAIL_UNSUBSCRIBE_HMAC_KEY");
    }
  }

  const optionalHints = ["REDIS_URL", "TRUST_PROXY", "TRUST_PROXY_HOPS", "SITE_URL"] as const;
  for (const key of optionalHints) {
    if (!envPresent(key)) missingOptional.push(key);
  }

  return { missingRequired, missingOptional };
}

export async function assertEnvForEnabledModules(): Promise<void> {
  const issues = await collectEnvValidationIssues();
  if (issues.missingRequired.length > 0) {
    throw new Error(`env ناقص: ${issues.missingRequired.join(", ")}`);
  }
}