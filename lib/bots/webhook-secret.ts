import { timingSafeEqual } from "crypto";

export function verifyWebhookSecret(
  headerValue: string | null,
  envValue: string | undefined
): boolean {
  if (!envValue?.trim()) {
    return false;
  }
  if (!headerValue) {
    return false;
  }
  try {
    const a = Buffer.from(headerValue.trim());
    const b = Buffer.from(envValue.trim());
    if (a.length !== b.length) {
      return false;
    }
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}