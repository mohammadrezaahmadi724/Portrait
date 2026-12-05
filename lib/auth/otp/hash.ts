import { createHmac, timingSafeEqual } from "crypto";

export function otpHmacKey(): string | null {
  const k = process.env.OTP_HMAC_KEY?.trim();
  return k || null;
}

export function hashOtpCode(code: string, destination: string, purpose: string): string {
  const key = otpHmacKey();
  if (!key) throw new Error("OTP_HMAC_KEY missing");
  const dest = destination.trim().toLowerCase();
  return createHmac("sha256", key).update(`${dest}:${purpose}:${code}`).digest("hex");
}

export function otpCodeMatchesStored(code: string, destination: string, purpose: string, storedHash: string): boolean {
  const hash = hashOtpCode(code, destination, purpose);
  try {
    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(storedHash, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function maskOtpDestination(destination: string): string {
  const d = destination.trim();
  if (d.includes("@")) {
    const [user, domain] = d.split("@");
    const u = user ?? "";
    return `${u.slice(0, 2)}***@${domain}`;
  }
  const digits = d.replace(/\D/g, "");
  if (digits.length >= 4) {
    return `${digits.slice(0, 4)}***${digits.slice(-2)}`;
  }
  return "***";
}