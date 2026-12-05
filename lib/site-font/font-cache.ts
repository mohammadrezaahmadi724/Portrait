export {
  __resetSiteFontSyncForTests,
  getSiteFontSync,
  invalidateSiteFontSyncCache,
  registerSiteFontRefresh,
  setSiteFontSyncCache,
  warmSiteFontSyncCache,
} from "./font-cache.mjs";

export type SiteFontRefreshFn = () => Promise<string>;