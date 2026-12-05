import type { SiteContact } from "./defaults";
import { SITE_CONTACT_DEFAULTS } from "./defaults";

let cached: SiteContact | null = null;
let expiresAt = 0;
const TTL_MS = 30_000;

/**
 * خواندن همگام برای buildStyleOneHtmlBuffer و route.js.
 * بدون کش تازه، پیش‌فرض واقعی برمی‌گردد (خروجی قطعی هش).
 * کش با refreshSiteContactCache از لودر async پر می‌شود؛ چند worker ممکن است تا TTL کوتاه متفاوت بمانند.
 */
export function getSiteContactSync(): SiteContact {
  if (cached && Date.now() < expiresAt) return cached;
  return SITE_CONTACT_DEFAULTS;
}

export function setSiteContactSyncCache(contact: SiteContact): void {
  cached = contact;
  expiresAt = Date.now() + TTL_MS;
}

export function invalidateSiteContactSyncCache(): void {
  cached = null;
  expiresAt = 0;
}