import type { SiteContact } from "./defaults";
import { SITE_CONTACT_DEFAULTS } from "./defaults";

let lastKnown: SiteContact = { ...SITE_CONTACT_DEFAULTS };
let freshUntil = 0;
let refreshInFlight: Promise<void> | null = null;

const TTL_MS = 30_000;

export type SiteContactRefreshFn = () => Promise<SiteContact>;

let refreshFn: SiteContactRefreshFn | null = null;

export function registerSiteContactRefresh(fn: SiteContactRefreshFn): void {
  refreshFn = fn;
}

function scheduleStaleRefresh(): void {
  if (Date.now() < freshUntil || refreshInFlight || !refreshFn) return;
  refreshInFlight = refreshFn()
    .then((contact) => {
      lastKnown = contact;
      freshUntil = Date.now() + TTL_MS;
    })
  .catch(() => {})
    .finally(() => {
      refreshInFlight = null;
    });
}

export function getSiteContactSync(): SiteContact {
  scheduleStaleRefresh();
  return lastKnown;
}

export function setSiteContactSyncCache(contact: SiteContact): void {
  lastKnown = contact;
  freshUntil = Date.now() + TTL_MS;
}

export function invalidateSiteContactSyncCache(): void {
  freshUntil = 0;
}

export function warmSiteContactSyncCache(contact: SiteContact): void {
  setSiteContactSyncCache(contact);
}

export function __resetSiteContactSyncForTests(): void {
  lastKnown = { ...SITE_CONTACT_DEFAULTS };
  freshUntil = 0;
  refreshInFlight = null;
}