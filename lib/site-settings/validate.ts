import { isValidEmailAddress } from "../email/email-address";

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

  if (!isValidEmailAddress(email)) return { ok: false, error: "ایمیل نامعتبر است." };
  if (!address) return { ok: false, error: "آدرس خالی است." };
  if (!phoneDisplay) return { ok: false, error: "تلفن نمایشی خالی است." };
  if (!phoneLink) return { ok: false, error: "لینک تلفن باید با tel: و فقط رقم/+ باشد." };

  return { ok: true };
}