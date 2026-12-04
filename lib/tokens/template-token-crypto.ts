import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

function encryptionKey(): Buffer {
  const raw = process.env.TEMPLATE_TOKEN_ENCRYPTION_KEY?.trim();
  if (!raw) {
    throw new Error("TEMPLATE_TOKEN_ENCRYPTION_KEY not set");
  }
  return createHash("sha256").update(raw).digest();
}

export function encryptTemplateActivationPlain(plain = randomBytes(24).toString("hex")) {
  const key = encryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const ciphertext = Buffer.concat([iv, tag, enc]).toString("base64url");
  const tokenHash = createHash("sha256").update(plain).digest("hex");
  return { plain, ciphertext, tokenHash };
}

export function decryptTemplateActivationCiphertext(ciphertext: string): string {
  const key = encryptionKey();
  const buf = Buffer.from(ciphertext, "base64url");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}