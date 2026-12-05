import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

export const DELIVERY_KEY_VERSION = "v1";

function decodeKeyMaterial(raw: string): Buffer | null {
  const t = raw.trim();
  if (/^[0-9a-fA-F]{64}$/.test(t)) {
    return Buffer.from(t, "hex");
  }
  try {
    const b = Buffer.from(t, "base64");
    if (b.length === 32) return b;
  } catch {
    /* ignore */
  }
  return null;
}

function keyBytes(): Buffer | null {
  const raw = process.env.DELIVERY_FIELD_ENCRYPTION_KEY?.trim();
  if (!raw) return null;
  return decodeKeyMaterial(raw);
}

/** ciphertext: version(2) + iv(12) + tag(16) + data — base64url */
export function encryptDeliveryField(plain: string): string | null {
  const key = keyBytes();
  if (!key) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const ver = Buffer.from(DELIVERY_KEY_VERSION, "utf8");
  return Buffer.concat([ver, iv, tag, enc]).toString("base64url");
}

export function decryptDeliveryField(ciphertext: string): string | null {
  const key = keyBytes();
  if (!key) return null;
  const buf = Buffer.from(ciphertext, "base64url");
  const ver = buf.subarray(0, 2).toString("utf8");
  if (ver !== DELIVERY_KEY_VERSION) return null;
  const iv = buf.subarray(2, 14);
  const tag = buf.subarray(14, 30);
  const data = buf.subarray(30);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}