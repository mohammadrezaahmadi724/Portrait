import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

function key(): Buffer | null {
  const raw = process.env.BOT_TOKEN_ENCRYPTION_KEY ?? process.env.SESSION_SECRET;
  if (!raw || raw.length < 16) return null;
  return createHash("sha256").update(raw).digest();
}

export function encryptBotToken(plain: string): string | null {
  const k = key();
  if (!k) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", k, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64url");
}

export function decryptBotToken(payload: string): string | null {
  const k = key();
  if (!k) return null;
  try {
    const buf = Buffer.from(payload, "base64url");
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", k, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}