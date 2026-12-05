import { SITE_FONT_DEFAULT_KEY } from "./registry.ts";

const CACHE_KEY = Symbol.for("portrait.siteFontCache.v1");
const TTL_MS = 30_000;

function cacheState() {
  if (!globalThis[CACHE_KEY]) {
    globalThis[CACHE_KEY] = {
      lastKnown: SITE_FONT_DEFAULT_KEY,
      freshUntil: 0,
      refreshInFlight: null,
      refreshFn: null,
    };
  }
  return globalThis[CACHE_KEY];
}

export function registerSiteFontRefresh(fn) {
  cacheState().refreshFn = fn;
}

function scheduleStaleRefresh() {
  const state = cacheState();
  if (Date.now() < state.freshUntil || state.refreshInFlight || !state.refreshFn) return;
  state.refreshInFlight = state
    .refreshFn()
    .then((fontKey) => {
      state.lastKnown = fontKey;
      state.freshUntil = Date.now() + TTL_MS;
    })
    .catch(() => {})
    .finally(() => {
      state.refreshInFlight = null;
    });
}

export function getSiteFontSync() {
  scheduleStaleRefresh();
  return cacheState().lastKnown;
}

export function setSiteFontSyncCache(fontKey) {
  const state = cacheState();
  state.lastKnown = fontKey;
  state.freshUntil = Date.now() + TTL_MS;
}

export function invalidateSiteFontSyncCache() {
  cacheState().freshUntil = 0;
}

export function warmSiteFontSyncCache(fontKey) {
  setSiteFontSyncCache(fontKey);
}

export function __resetSiteFontSyncForTests() {
  const state = cacheState();
  state.lastKnown = SITE_FONT_DEFAULT_KEY;
  state.freshUntil = 0;
  state.refreshInFlight = null;
}