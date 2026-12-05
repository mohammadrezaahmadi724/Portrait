"use server";

import { redirect } from "next/navigation";
import { getDb } from "../../../../../db/client";
import { shopAdminAudit, siteSettings, siteSettingsRevisions } from "../../../../../db/schema";
import { requireAdminUser } from "../../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import { afterSiteFontSaved } from "../../../../../lib/site-font/sync-font";
import { parseSiteFontKey, SITE_FONT_DEFAULT_KEY } from "../../../../../lib/site-font/registry";

export async function saveSiteFontAction(formData: FormData) {
  if (!(await isModuleEnabled("site_settings"))) {
    redirect("/panel/settings/font?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings/font?error=db");

  const fontKey = parseSiteFontKey(String(formData.get("siteFont") ?? SITE_FONT_DEFAULT_KEY));

  await db.transaction(async (tx) => {
    const beforeRows = await tx.select().from(siteSettings);
    const before = Object.fromEntries(beforeRows.map((r) => [r.settingKey, r.settingValue]));

    await tx
      .insert(siteSettings)
      .values({
        settingKey: "site_font",
        settingValue: fontKey,
        valueType: "text",
        published: true,
      })
      .onConflictDoUpdate({
        target: siteSettings.settingKey,
        set: { settingValue: fontKey, updatedAt: new Date() },
      });

    await tx.insert(siteSettingsRevisions).values({
      snapshotJson: { site_font: fontKey },
      authorUserId: admin.id,
    });

    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "site_settings",
      entityId: "site_font",
      action: "update",
      beforeJson: before,
      afterJson: { site_font: fontKey },
    });
  });

  await afterSiteFontSaved();
  redirect("/panel/settings/font?saved=1");
}

export async function readSiteFontForPanel() {
  if (!(await isModuleEnabled("site_settings"))) {
    return { enabled: false, fontKey: SITE_FONT_DEFAULT_KEY };
  }
  const db = getDb();
  if (!db) return { enabled: true, fontKey: SITE_FONT_DEFAULT_KEY, dbMissing: true };
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.settingKey, r.settingValue]));
  return { enabled: true, fontKey: parseSiteFontKey(map.get("site_font")) };
}