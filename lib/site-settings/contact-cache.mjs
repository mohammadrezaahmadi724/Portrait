import { SITE_CONTACT_DEFAULTS } from "./defaults.ts";

const CACHE_KEY = Symbol.for("portrait.siteContactCache.v1");
const TTL_MS = 30_000;

function cacheState() {
  if (!globalThis[CACHE_KEY]) {
    globalThis[CACHE_KEY] = {
      lastKnown: { ...SITE_CONTACT_DEFAULTS },
      freshUntil: 0,
      refreshInFlight: null,
      refreshFn: null,
    };
  }
  return globalThis[CACHE_KEY];
}

export function registerSiteContactRefresh(fn) {
  cacheState().refreshFn = fn;
}

function scheduleStaleRefresh() {
  const state = cacheState();
  if (Date.now() < state.freshUntil || state.refreshInFlight || !state.refreshFn) return;
  state.refreshInFlight = state
    .refreshFn()
    .then((contact) => {
      state.lastKnown = contact;
      state.freshUntil = Date.now() + TTL_MS;
    })
    .catch(() => {})
    .finally(() => {
      state.refreshInFlight = null;
    });
}

export function getSiteContactSync() {
  scheduleStaleRefresh();
  return cacheState().lastKnown;
}

export function setSiteContactSyncCache(contact) {
  const state = cacheState();
  state.lastKnown = contact;
  state.freshUntil = Date.now() + TTL_MS;
}

export function invalidateSiteContactSyncCache() {
  cacheState().freshUntil = 0;
}

export function warmSiteContactSyncCache(contact) {
  setSiteContactSyncCache(contact);
}

export function __resetSiteContactSyncForTests() {
  const state = cacheState();
  state.lastKnown = { ...SITE_CONTACT_DEFAULTS };
  state.freshUntil = 0;
  state.refreshInFlight = null;
}