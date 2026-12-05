"use server";

import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "../../../../db/client";
import { siteSettings, siteSettingsRevisions, shopAdminAudit } from "../../../../db/schema";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { SITE_CONTACT_DEFAULTS } from "../../../../lib/site-settings/defaults";
import { parsePublishedSiteContact, SITE_CONTACT_FIELD_LIMITS } from "../../../../lib/site-settings/parse-contact";
import { afterSiteSettingsSaved } from "../../../../lib/site-settings/load-contact";
import { validateSiteContactInput } from "../../../../lib/site-settings/validate";

function trimInput(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().slice(0, SITE_CONTACT_FIELD_LIMITS.MAX_EMAIL),
    address: String(formData.get("address") ?? "").trim().slice(0, SITE_CONTACT_FIELD_LIMITS.MAX_ADDRESS),
    phoneDisplay: String(formData.get("phoneDisplay") ?? "")
      .trim()
      .slice(0, SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_DISPLAY),
    phoneLink: String(formData.get("phoneLink") ?? "")
      .trim()
      .slice(0, SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_LINK),
  };
}

export async function saveSiteSettingsAction(formData: FormData) {
  if (!(await isModuleEnabled("site_settings"))) {
    redirect("/panel/settings?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings?error=db");

  const input = trimInput(formData);
  const v = validateSiteContactInput(input);
  if (!v.ok) redirect("/panel/settings?error=validation");

  const snapshot = {
    contact_email: input.email,
    contact_address: input.address,
    contact_phone_display: input.phoneDisplay,
    contact_phone_link: input.phoneLink,
  };

  await db.transaction(async (tx) => {
    const beforeRows = await tx.select().from(siteSettings);
    const before = Object.fromEntries(beforeRows.map((r) => [r.settingKey, r.settingValue]));

    for (const [key, value] of Object.entries(snapshot)) {
      await tx
        .insert(siteSettings)
        .values({ settingKey: key, settingValue: value, valueType: "text", published: true })
        .onConflictDoUpdate({
          target: siteSettings.settingKey,
          set: { settingValue: value, updatedAt: new Date() },
        });
    }

    await tx.insert(siteSettingsRevisions).values({
      snapshotJson: snapshot,
      authorUserId: admin.id,
    });

    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "site_settings",
      entityId: "contact",
      action: "update",
      beforeJson: before,
      afterJson: snapshot,
    });
  });

  await afterSiteSettingsSaved();
  redirect("/panel/settings?saved=1");
}

export async function restoreSiteSettingsRevisionAction(formData: FormData) {
  if (!(await isModuleEnabled("site_settings"))) {
    redirect("/panel/settings?error=module");
  }
  const admin = await requireAdminUser();
  const db = getDb();
  if (!db) redirect("/panel/settings?error=db");
  const revisionId = String(formData.get("revisionId") ?? "").trim();
  if (!revisionId) redirect("/panel/settings?error=validation");

  const [rev] = await db
    .select()
    .from(siteSettingsRevisions)
    .where(eq(siteSettingsRevisions.id, revisionId))
    .limit(1);
  const snapshot = rev?.snapshotJson as Record<string, string> | undefined;
  if (!snapshot) redirect("/panel/settings?error=validation");

  const contact = parsePublishedSiteContact({
    email: snapshot.contact_email ?? "",
    address: snapshot.contact_address ?? "",
    phoneDisplay: snapshot.contact_phone_display ?? "",
    phoneLink: snapshot.contact_phone_link ?? "",
  });
  if (!contact) redirect("/panel/settings?error=validation");

  await db.transaction(async (tx) => {
    const beforeRows = await tx.select().from(siteSettings);
    const before = Object.fromEntries(beforeRows.map((r) => [r.settingKey, r.settingValue]));
    for (const [key, value] of Object.entries(snapshot)) {
      await tx
        .insert(siteSettings)
        .values({ settingKey: key, settingValue: value, valueType: "text", published: true })
        .onConflictDoUpdate({
          target: siteSettings.settingKey,
          set: { settingValue: value, updatedAt: new Date() },
        });
    }
    await tx.insert(siteSettingsRevisions).values({
      snapshotJson: snapshot,
      authorUserId: admin.id,
    });
    await tx.insert(shopAdminAudit).values({
      actorUserId: admin.id,
      entity: "site_settings",
      entityId: "contact",
      action: "restore",
      beforeJson: before,
      afterJson: snapshot,
    });
  });

  await afterSiteSettingsSaved();
  redirect("/panel/settings?saved=1");
}

export async function listSiteSettingsRevisions() {
  const db = getDb();
  if (!db) return [];
  return db
    .select({
      id: siteSettingsRevisions.id,
      createdAt: siteSettingsRevisions.createdAt,
    })
    .from(siteSettingsRevisions)
    .orderBy(desc(siteSettingsRevisions.createdAt))
    .limit(20);
}

export async function readSiteSettingsForPanel() {
  if (!(await isModuleEnabled("site_settings"))) {
    return { enabled: false, contact: SITE_CONTACT_DEFAULTS };
  }
  const db = getDb();
  if (!db) return { enabled: true, contact: SITE_CONTACT_DEFAULTS, dbMissing: true };
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.settingKey, r.settingValue]));
  const contact =
    parsePublishedSiteContact({
      email: map.get("contact_email") ?? "",
      address: map.get("contact_address") ?? "",
      phoneDisplay: map.get("contact_phone_display") ?? "",
      phoneLink: map.get("contact_phone_link") ?? "",
    }) ?? SITE_CONTACT_DEFAULTS;
  return { enabled: true, contact };
}