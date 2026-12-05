import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { siteSettings } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { parseSiteFontKey, SITE_FONT_DEFAULT_KEY } from "./registry";

export async function loadSiteFontKeyFromDbOrDefault(): Promise<string> {
  if (!(await isModuleEnabled("site_settings"))) {
    return SITE_FONT_DEFAULT_KEY;
  }
  const db = getDb();
  if (!db) return SITE_FONT_DEFAULT_KEY;
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.settingKey, "site_font"))
    .limit(1);
  return parseSiteFontKey(row?.settingValue);
}