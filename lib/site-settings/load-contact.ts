import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { siteSettings } from "../../db/schema/site-settings";
import { isModuleEnabled } from "../modules/registry";
import type { SiteContact } from "./defaults";
import { SITE_CONTACT_DEFAULTS } from "./defaults";
import {
  invalidateSiteContactSyncCache,
  setSiteContactSyncCache,
} from "./sync-contact";

const KEYS = ["contact_email", "contact_address", "contact_phone_display", "contact_phone_link"] as const;

export async function getSiteContactForPublic(): Promise<SiteContact> {
  const contact = await loadSiteContactFromDbOrDefaults();
  setSiteContactSyncCache(contact);
  return contact;
}

export async function refreshSiteContactCache(): Promise<SiteContact> {
  return getSiteContactForPublic();
}

async function loadSiteContactFromDbOrDefaults(): Promise<SiteContact> {
  if (!(await isModuleEnabled("site_settings"))) {
    return SITE_CONTACT_DEFAULTS;
  }
  const db = getDb();
  if (!db) return SITE_CONTACT_DEFAULTS;

  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.published, true));
  const map = new Map(rows.map((r) => [r.settingKey, r.settingValue]));
  const email = map.get("contact_email")?.trim();
  const address = map.get("contact_address")?.trim();
  const phoneDisplay = map.get("contact_phone_display")?.trim();
  const phoneLink = map.get("contact_phone_link")?.trim();

  if (!email || !address || !phoneDisplay || !phoneLink) {
    return SITE_CONTACT_DEFAULTS;
  }
  return { email, address, phoneDisplay, phoneLink };
}

export function siteSettingsKeys(): readonly string[] {
  return KEYS;
}

export async function afterSiteSettingsSaved(): Promise<void> {
  invalidateSiteContactSyncCache();
  await refreshSiteContactCache();
}