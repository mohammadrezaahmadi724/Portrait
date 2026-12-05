import {
  invalidateSiteContactSyncCache,
  setSiteContactSyncCache,
} from "./sync-contact";
import { loadSiteContactFromDbOrDefaults } from "./load-contact-data";

const KEYS = ["contact_email", "contact_address", "contact_phone_display", "contact_phone_link"] as const;

export async function getSiteContactForPublic(): Promise<import("./defaults").SiteContact> {
  const contact = await loadSiteContactFromDbOrDefaults();
  setSiteContactSyncCache(contact);
  return contact;
}

export async function refreshSiteContactCache(): Promise<import("./defaults").SiteContact> {
  return getSiteContactForPublic();
}

export function siteSettingsKeys(): readonly string[] {
  return KEYS;
}

export async function afterSiteSettingsSaved(): Promise<void> {
  invalidateSiteContactSyncCache();
  await refreshSiteContactCache();
}