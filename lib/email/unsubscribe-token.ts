import { createHash, createHmac, timingSafeEqual } from "crypto";

function hmacKey(): string | null {
  const k = process.env.EMAIL_UNSUBSCRIBE_HMAC_KEY?.trim();
  return k || null;
}

/** توکن بی‌حالت برای لینک انصراف */
export function mintEmailUnsubscribeToken(subscriberId: string, email: string): string | null {
  const key = hmacKey();
  if (!key) return null;
  return createHmac("sha256", key)
    .update(`${subscriberId}:${email.toLowerCase()}`)
    .digest("base64url");
}

export function hashEmailUnsubscribeToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function storedUnsubscribeHashForSubscriber(subscriberId: string, email: string): string | null {
  const token = mintEmailUnsubscribeToken(subscriberId, email);
  if (!token) return null;
  return hashEmailUnsubscribeToken(token);
}

export function unsubscribeTokenMatchesStored(rawToken: string, storedHash: string): boolean {
  const hash = hashEmailUnsubscribeToken(rawToken);
  try {
    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(storedHash, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}