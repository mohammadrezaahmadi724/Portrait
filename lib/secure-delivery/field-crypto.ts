import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

function keyBytes(): Buffer | null {
  const raw = process.env.DELIVERY_FIELD_ENCRYPTION_KEY?.trim();
  if (!raw || raw.length < 32) return null;
  return Buffer.from(raw.slice(0, 32), "utf8");
}

export function encryptDeliveryField(plain: string): string | null {
  const key = keyBytes();
  if (!key) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64url");
}

export function decryptDeliveryField(ciphertext: string): string | null {
  const key = keyBytes();
  if (!key) return null;
  const buf = Buffer.from(ciphertext, "base64url");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}