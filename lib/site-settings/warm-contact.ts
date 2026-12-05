import { loadSiteContactFromDbOrDefaults } from "./load-contact-data";
import { warmSiteContactSyncCache } from "./sync-contact";

/** گرم کردن کش تماس در شروع سرور Node (instrumentation). */
export async function warmSiteContactOnBoot(): Promise<void> {
  try {
    const contact = await loadSiteContactFromDbOrDefaults();
    warmSiteContactSyncCache(contact);
  } catch {
    /* defaults until DB load succeeds */
  }
}