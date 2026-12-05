import { isValidEmailAddress } from "../email/email-address";
import { SITE_CONTACT_FIELD_LIMITS } from "./parse-contact";

export function isValidSitePhoneDigits(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return /^[0-9+]+$/.test(trimmed);
}

export function normalizePhoneLinkE164(link: string): string | null {
  const trimmed = link.trim();
  if (!trimmed.startsWith("tel:")) return null;
  const digits = trimmed.slice(4);
  if (!isValidSitePhoneDigits(digits)) return null;
  return `tel:${digits}`;
}

export function validateSiteContactInput(input: {
  email: string;
  address: string;
  phoneDisplay: string;
  phoneLink: string;
}): { ok: true } | { ok: false; error: string } {
  const email = input.email.trim();
  const address = input.address.trim();
  const phoneDisplay = input.phoneDisplay.trim();
  const phoneLink = normalizePhoneLinkE164(input.phoneLink.trim());

  if (email.length > SITE_CONTACT_FIELD_LIMITS.MAX_EMAIL) {
    return { ok: false, error: "ایمیل از حد مجاز طولانی‌تر است." };
  }
  if (address.length > SITE_CONTACT_FIELD_LIMITS.MAX_ADDRESS) {
    return { ok: false, error: "آدرس از حد مجاز طولانی‌تر است." };
  }
  if (phoneDisplay.length > SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_DISPLAY) {
    return { ok: false, error: "تلفن نمایشی از حد مجاز طولانی‌تر است." };
  }
  const phoneLinkRaw = input.phoneLink.trim();
  if (phoneLinkRaw.length > SITE_CONTACT_FIELD_LIMITS.MAX_PHONE_LINK) {
    return { ok: false, error: "لینک تلفن از حد مجاز طولانی‌تر است." };
  }

  if (!isValidEmailAddress(email)) return { ok: false, error: "ایمیل نامعتبر است." };
  if (!address) return { ok: false, error: "آدرس خالی است." };
  if (!phoneDisplay) return { ok: false, error: "تلفن نمایشی خالی است." };
  if (!phoneLink) return { ok: false, error: "لینک تلفن باید با tel: و فقط رقم/+ باشد." };

  return { ok: true };
}