import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { siteSettings } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export type CaptchaFormKey =
  | "login"
  | "signup"
  | "otp_request"
  | "contact_form"
  | "email_subscribe";

export type CaptchaFormsConfig = Record<CaptchaFormKey, boolean>;

export const CAPTCHA_FORMS_DEFAULTS: CaptchaFormsConfig = {
  login: false,
  signup: false,
  otp_request: false,
  contact_form: false,
  email_subscribe: false,
};

const SETTINGS_KEY = "captcha_forms";

export function parseCaptchaFormsConfig(raw: unknown): CaptchaFormsConfig {
  const base = { ...CAPTCHA_FORMS_DEFAULTS };
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Record<string, unknown>;
  for (const key of Object.keys(base) as CaptchaFormKey[]) {
    if (typeof o[key] === "boolean") base[key] = o[key];
  }
  return base;
}

export async function loadCaptchaFormsConfig(): Promise<CaptchaFormsConfig> {
  if (!(await isModuleEnabled("captcha"))) return { ...CAPTCHA_FORMS_DEFAULTS };
  const db = getDb();
  if (!db) return { ...CAPTCHA_FORMS_DEFAULTS };
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, SETTINGS_KEY))
    .limit(1);
  if (!row?.settingValue) return { ...CAPTCHA_FORMS_DEFAULTS };
  try {
    return parseCaptchaFormsConfig(JSON.parse(row.settingValue));
  } catch {
    return { ...CAPTCHA_FORMS_DEFAULTS };
  }
}

export async function isCaptchaRequiredForForm(form: CaptchaFormKey): Promise<boolean> {
  const cfg = await loadCaptchaFormsConfig();
  return cfg[form] === true;
}

export { SETTINGS_KEY as CAPTCHA_SETTINGS_KEY };