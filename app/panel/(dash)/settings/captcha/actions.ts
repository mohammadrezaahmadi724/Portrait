"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../../db/client";
import { shopAdminAudit, siteSettings, siteSettingsRevisions } from "../../../../../db/schema";
import { requireAdminUser } from "../../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import {
  CAPTCHA_FORMS_DEFAULTS,
  CAPTCHA_SETTINGS_KEY,
  parseCaptchaFormsConfig,
} from "../../../../../lib/captcha/settings";

function configFromForm(formData: FormData) {
  return parseCaptchaFormsConfig({
    login: formData.get("login") === "on",
    signup: formData.get("signup") === "on",
    otp_request: formData.get("otp_request") === "on",
    contact_form: formData.get("contact_form") === "on",
    email_subscribe: formData.get("email_subscribe") === "on",
  });
}

export async function saveCaptchaSettingsAction(formData: FormData) {
  if (!(await isModuleEnabled("captcha"))) {
    redirect("/panel/settings/captcha?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings/captcha?error=db");

  const config = configFromForm(formData);
  const json = JSON.stringify(config);

  await db.transaction(async (tx) => {
    const [before] = await tx
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.settingKey, CAPTCHA_SETTINGS_KEY))
      .limit(1);

    await tx
      .insert(siteSettings)
      .values({
        settingKey: CAPTCHA_SETTINGS_KEY,
        settingValue: json,
        valueType: "json",
        published: true,
      })
      .onConflictDoUpdate({
        target: siteSettings.settingKey,
        set: { settingValue: json, updatedAt: new Date() },
      });

    await tx.insert(siteSettingsRevisions).values({
      snapshotJson: { captcha_forms: config },
      authorUserId: admin.id,
    });

    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "captcha",
      entityId: "forms",
      action: "update",
      beforeJson: before ? JSON.parse(before.settingValue) : CAPTCHA_FORMS_DEFAULTS,
      afterJson: config,
    });
  });

  redirect("/panel/settings/captcha?saved=1");
}

export async function readCaptchaSettingsForPanel() {
  if (!(await isModuleEnabled("captcha"))) {
    return { enabled: false, config: CAPTCHA_FORMS_DEFAULTS };
  }
  const db = getDb();
  if (!db) return { enabled: true, config: CAPTCHA_FORMS_DEFAULTS, dbMissing: true };
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, CAPTCHA_SETTINGS_KEY))
    .limit(1);
  if (!row?.settingValue) return { enabled: true, config: CAPTCHA_FORMS_DEFAULTS };
  try {
    return { enabled: true, config: parseCaptchaFormsConfig(JSON.parse(row.settingValue)) };
  } catch {
    return { enabled: true, config: CAPTCHA_FORMS_DEFAULTS };
  }
}