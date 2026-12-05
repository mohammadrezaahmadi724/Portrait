import type { SiteContact } from "./defaults";
import { validateSiteContactInput } from "./validate";

const MAX_EMAIL = 254;
const MAX_ADDRESS = 500;
const MAX_PHONE_DISPLAY = 80;
const MAX_PHONE_LINK = 32;

export function parsePublishedSiteContact(raw: {
  email: string;
  address: string;
  phoneDisplay: string;
  phoneLink: string;
}): SiteContact | null {
  const email = raw.email.trim().slice(0, MAX_EMAIL);
  const address = raw.address.trim().slice(0, MAX_ADDRESS);
  const phoneDisplay = raw.phoneDisplay.trim().slice(0, MAX_PHONE_DISPLAY);
  const phoneLink = raw.phoneLink.trim().slice(0, MAX_PHONE_LINK);
  const v = validateSiteContactInput({ email, address, phoneDisplay, phoneLink });
  if (!v.ok) return null;
  return { email, address, phoneDisplay, phoneLink };
}

export const SITE_CONTACT_FIELD_LIMITS = {
  MAX_EMAIL,
  MAX_ADDRESS,
  MAX_PHONE_DISPLAY,
  MAX_PHONE_LINK,
} as const;