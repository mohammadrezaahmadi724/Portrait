"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { siteSettings, siteSettingsRevisions, shopAdminAudit } from "../../../../db/schema";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { SITE_CONTACT_DEFAULTS } from "../../../../lib/site-settings/defaults";
import { afterSiteSettingsSaved } from "../../../../lib/site-settings/load-contact";
import { validateSiteContactInput } from "../../../../lib/site-settings/validate";

export async function saveSiteSettingsAction(formData: FormData) {
  if (!(await isModuleEnabled("site_settings"))) {
    redirect("/panel/settings?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings?error=db");

  const input = {
    email: String(formData.get("email") ?? ""),
    address: String(formData.get("address") ?? ""),
    phoneDisplay: String(formData.get("phoneDisplay") ?? ""),
    phoneLink: String(formData.get("phoneLink") ?? ""),
  };
  const v = validateSiteContactInput(input);
  if (!v.ok) redirect("/panel/settings?error=validation");

  const snapshot = {
    contact_email: input.email.trim(),
    contact_address: input.address.trim(),
    contact_phone_display: input.phoneDisplay.trim(),
    contact_phone_link: input.phoneLink.trim(),
  };

  const beforeRows = await db.select().from(siteSettings);
  const before = Object.fromEntries(beforeRows.map((r) => [r.settingKey, r.settingValue]));

  for (const [key, value] of Object.entries(snapshot)) {
    await db
      .insert(siteSettings)
      .values({ settingKey: key, settingValue: value, valueType: "text", published: true })
      .onConflictDoUpdate({
        target: siteSettings.settingKey,
        set: { settingValue: value, updatedAt: new Date() },
      });
  }

  await db.insert(siteSettingsRevisions).values({
    snapshotJson: snapshot,
    authorUserId: admin.id,
  });

  await db.insert(shopAdminAudit).values({
    actorUserId: admin.id,
    entity: "site_settings",
    entityId: "contact",
    action: "update",
    beforeJson: before,
    afterJson: snapshot,
  });

  await afterSiteSettingsSaved();
  redirect("/panel/settings?saved=1");
}

export async function readSiteSettingsForPanel() {
  if (!(await isModuleEnabled("site_settings"))) {
    return { enabled: false, contact: SITE_CONTACT_DEFAULTS };
  }
  const db = getDb();
  if (!db) return { enabled: true, contact: SITE_CONTACT_DEFAULTS, dbMissing: true };
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.settingKey, r.settingValue]));
  return {
    enabled: true,
    contact: {
      email: map.get("contact_email") ?? SITE_CONTACT_DEFAULTS.email,
      address: map.get("contact_address") ?? SITE_CONTACT_DEFAULTS.address,
      phoneDisplay: map.get("contact_phone_display") ?? SITE_CONTACT_DEFAULTS.phoneDisplay,
      phoneLink: map.get("contact_phone_link") ?? SITE_CONTACT_DEFAULTS.phoneLink,
    },
  };
}