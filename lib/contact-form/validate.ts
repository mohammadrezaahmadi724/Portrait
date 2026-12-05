import { isValidEmailAddress } from "../email/email-address";
import { normalizeSmsIrMobile } from "../sms/normalize-mobile";

export const CONTACT_LIMITS = {
  NAME_MAX: 120,
  SUBJECT_MAX: 200,
  BODY_MAX: 4000,
  MOBILE_MAX: 20,
} as const;

export type ContactFormInput = {
  name: string;
  email: string;
  mobile: string;
  subject: string;
  body: string;
};

export function parseContactFormInput(formData: FormData): ContactFormInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    mobile: String(formData.get("mobile") ?? "").trim(),
    subject: String(formData.get("subject") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
  };
}

export function validateContactForm(input: ContactFormInput): { ok: true } | { ok: false; code: string } {
  if (!input.name || input.name.length > CONTACT_LIMITS.NAME_MAX) {
    return { ok: false, code: "name" };
  }
  if (!input.subject || input.subject.length > CONTACT_LIMITS.SUBJECT_MAX) {
    return { ok: false, code: "subject" };
  }
  if (!input.body || input.body.length > CONTACT_LIMITS.BODY_MAX) {
    return { ok: false, code: "body" };
  }
  const hasEmail = Boolean(input.email);
  const hasMobile = Boolean(input.mobile);
  if (!hasEmail && !hasMobile) {
    return { ok: false, code: "contact_channel" };
  }
  if (hasEmail && !isValidEmailAddress(input.email)) {
    return { ok: false, code: "email" };
  }
  if (hasMobile) {
    if (input.mobile.length > CONTACT_LIMITS.MOBILE_MAX) return { ok: false, code: "mobile" };
    if (!normalizeSmsIrMobile(input.mobile) && !/^09\d{9}$/.test(input.mobile.replace(/\D/g, "").slice(-11))) {
      return { ok: false, code: "mobile" };
    }
  }
  return { ok: true };
}