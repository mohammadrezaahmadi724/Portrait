export {
  __resetSiteContactSyncForTests,
  getSiteContactSync,
  invalidateSiteContactSyncCache,
  registerSiteContactRefresh,
  setSiteContactSyncCache,
  warmSiteContactSyncCache,
  type SiteContactRefreshFn,
} from "./contact-cache";

import { registerSiteContactRefresh } from "./contact-cache";

registerSiteContactRefresh(async () => {
  const { loadSiteContactFromDbOrDefaults } = await import("./load-contact-data");
  return loadSiteContactFromDbOrDefaults();
});