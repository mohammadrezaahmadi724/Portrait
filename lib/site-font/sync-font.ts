import {
  invalidateSiteFontSyncCache,
  registerSiteFontRefresh,
  setSiteFontSyncCache,
} from "./font-cache";

export {
  __resetSiteFontSyncForTests,
  getSiteFontSync,
  invalidateSiteFontSyncCache,
  registerSiteFontRefresh,
  setSiteFontSyncCache,
  warmSiteFontSyncCache,
} from "./font-cache";

registerSiteFontRefresh(async () => {
  const { loadSiteFontKeyFromDbOrDefault } = await import("./load-font-data");
  return loadSiteFontKeyFromDbOrDefault();
});

export async function getSiteFontForPublic(): Promise<string> {
  const { loadSiteFontKeyFromDbOrDefault } = await import("./load-font-data");
  const key = await loadSiteFontKeyFromDbOrDefault();
  setSiteFontSyncCache(key);
  return key;
}

export async function afterSiteFontSaved(): Promise<void> {
  invalidateSiteFontSyncCache();
  await getSiteFontForPublic();
}