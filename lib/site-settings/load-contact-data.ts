import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { siteSettings } from "../../db/schema/site-settings";
import { isModuleEnabled } from "../modules/registry";
import type { SiteContact } from "./defaults";
import { SITE_CONTACT_DEFAULTS } from "./defaults";
import { parsePublishedSiteContact } from "./parse-contact";

export async function loadSiteContactFromDbOrDefaults(): Promise<SiteContact> {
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
  return (
    parsePublishedSiteContact({
      email: map.get("contact_email") ?? "",
      address: map.get("contact_address") ?? "",
      phoneDisplay: map.get("contact_phone_display") ?? "",
      phoneLink: map.get("contact_phone_link") ?? "",
    }) ?? SITE_CONTACT_DEFAULTS
  );
}