"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { shopAdminAudit, siteSettings, siteSettingsRevisions } from "../../../../../db/schema";
import { requireAdminUser } from "../../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import {
  AUTH_OTP_SETTINGS_KEY,
  parseOtpAdminConfig,
} from "../../../../../lib/auth/otp/config";
import { OTP_CONFIG_DEFAULTS } from "../../../../../lib/auth/otp/types";

function configFromForm(formData: FormData) {
  return parseOtpAdminConfig({
    emailEnabled: formData.get("emailEnabled") === "on",
    smsEnabled: formData.get("smsEnabled") === "on",
    flows: {
      login: formData.get("flow_login") === "on",
      signup: formData.get("flow_signup") === "on",
      password_reset: formData.get("flow_password_reset") === "on",
      sensitive_action: formData.get("flow_sensitive_action") === "on",
    },
    codeLength: Number(formData.get("codeLength")),
    ttlSeconds: Number(formData.get("ttlSeconds")),
    maxAttempts: Number(formData.get("maxAttempts")),
    resendSeconds: Number(formData.get("resendSeconds")),
    dailyCapPerDestination: Number(formData.get("dailyCapPerDestination")),
  });
}

export async function saveOtpSettingsAction(formData: FormData) {
  if (!(await isModuleEnabled("auth_otp"))) {
    redirect("/panel/settings/otp?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings/otp?error=db");

  const config = configFromForm(formData);
  const json = JSON.stringify(config);

  await db.transaction(async (tx) => {
    const [before] = await tx
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.settingKey, AUTH_OTP_SETTINGS_KEY))
      .limit(1);

    await tx
      .insert(siteSettings)
      .values({
        settingKey: AUTH_OTP_SETTINGS_KEY,
        settingValue: json,
        valueType: "json",
        published: true,
      })
      .onConflictDoUpdate({
        target: siteSettings.settingKey,
        set: { settingValue: json, updatedAt: new Date() },
      });

    await tx.insert(siteSettingsRevisions).values({
      snapshotJson: { auth_otp_config: config },
      authorUserId: admin.id,
    });

    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "auth_otp",
      entityId: "config",
      action: "update",
      beforeJson: before ? JSON.parse(before.settingValue) : OTP_CONFIG_DEFAULTS,
      afterJson: config,
    });
  });

  redirect("/panel/settings/otp?saved=1");
}

export async function readOtpSettingsForPanel() {
  if (!(await isModuleEnabled("auth_otp"))) {
    return { enabled: false, config: OTP_CONFIG_DEFAULTS };
  }
  const db = getDb();
  if (!db) return { enabled: true, config: OTP_CONFIG_DEFAULTS, dbMissing: true };
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, AUTH_OTP_SETTINGS_KEY))
    .limit(1);
  let config = OTP_CONFIG_DEFAULTS;
  if (row?.settingValue) {
    try {
      config = parseOtpAdminConfig(JSON.parse(row.settingValue));
    } catch {
      config = OTP_CONFIG_DEFAULTS;
    }
  }
  return { enabled: true, config };
}