import { timingSafeEqual } from "crypto";

/** Telegram setWebhook secret_token: 1-256 chars, A-Za-z0-9_- only */
export function isValidTelegramWebhookSecretFormat(secret: string): boolean {
  return /^[\w-]{1,256}$/.test(secret);
}

export function verifyTelegramWebhookSecret(
  header: string | null,
  expected: string
): boolean {
  if (!header || !expected) return false;
  const a = Buffer.from(header, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}