import { getDb } from "../../../db/client";
import { siteSettings } from "../../../db/schema";
import { eq } from "drizzle-orm";
import { isModuleEnabled } from "../../modules/registry";
import {
  OTP_CONFIG_DEFAULTS,
  OTP_PURPOSES,
  type OtpAdminConfig,
  type OtpFlowFlags,
  type OtpPurpose,
} from "./types";

const SETTINGS_KEY = "auth_otp_config";

function clampInt(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function parseOtpAdminConfig(raw: unknown): OtpAdminConfig {
  const base = structuredClone(OTP_CONFIG_DEFAULTS);
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Record<string, unknown>;
  if (typeof o.emailEnabled === "boolean") base.emailEnabled = o.emailEnabled;
  if (typeof o.smsEnabled === "boolean") base.smsEnabled = o.smsEnabled;
  if (o.flows && typeof o.flows === "object") {
    const f = o.flows as OtpFlowFlags;
    for (const key of Object.keys(base.flows) as (keyof OtpFlowFlags)[]) {
      if (typeof f[key] === "boolean") base.flows[key] = f[key];
    }
  }
  base.codeLength = clampInt(Number(o.codeLength), 4, 8, base.codeLength);
  base.ttlSeconds = clampInt(Number(o.ttlSeconds), 60, 3600, base.ttlSeconds);
  base.maxAttempts = clampInt(Number(o.maxAttempts), 1, 20, base.maxAttempts);
  base.resendSeconds = clampInt(Number(o.resendSeconds), 30, 600, base.resendSeconds);
  base.dailyCapPerDestination = clampInt(
    Number(o.dailyCapPerDestination),
    1,
    100,
    base.dailyCapPerDestination
  );
  return base;
}

export async function loadOtpAdminConfig(): Promise<OtpAdminConfig> {
  if (!(await isModuleEnabled("auth_otp"))) return structuredClone(OTP_CONFIG_DEFAULTS);
  const db = getDb();
  if (!db) return structuredClone(OTP_CONFIG_DEFAULTS);
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, SETTINGS_KEY))
    .limit(1);
  if (!row?.settingValue) return structuredClone(OTP_CONFIG_DEFAULTS);
  try {
    return parseOtpAdminConfig(JSON.parse(row.settingValue));
  } catch {
    return structuredClone(OTP_CONFIG_DEFAULTS);
  }
}

export function isOtpFlowEnabled(config: OtpAdminConfig, purpose: OtpPurpose): boolean {
  if (!OTP_PURPOSES.includes(purpose)) return false;
  return config.flows[purpose] === true;
}

export { SETTINGS_KEY as AUTH_OTP_SETTINGS_KEY };