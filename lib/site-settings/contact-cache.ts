import type { SiteContact } from "./defaults";

export type SiteContactRefreshFn = () => Promise<SiteContact>;

export {
  __resetSiteContactSyncForTests,
  getSiteContactSync,
  invalidateSiteContactSyncCache,
  registerSiteContactRefresh,
  setSiteContactSyncCache,
  warmSiteContactSyncCache,
} from "./contact-cache.mjs";