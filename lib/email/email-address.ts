const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function isValidEmailAddress(email: string): boolean {
  if (!email || email.length > 320) return false;
  if (/[\r\n]/.test(email)) return false;
  return EMAIL_RE.test(email);
}

/** حذف CR/LF از مقادیر هدر ایمیل */
export function sanitizeEmailHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function sanitizeEmailHeaders(
  headers: Record<string, string> | undefined
): Record<string, string> | undefined {
  if (!headers) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    if (/[\r\n]/.test(k)) continue;
    out[k] = sanitizeEmailHeaderValue(String(v));
  }
  return out;
}