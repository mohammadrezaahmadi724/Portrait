import { createHash } from "crypto";
import { headers } from "next/headers";
import { checkIpRateLimit, checkScopedRateLimit } from "../rate-limit/ip-bucket";
import { clientIpFromHeaders } from "../http/client-ip";

const EMAIL_LIMIT = 12;
const IP_LIMIT = 40;
const COMBINED_LIMIT = 8;

export async function checkLoginRateLimits(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const emailBucket = `login:${createHash("sha256").update(normalized).digest("hex").slice(0, 16)}`;
  const emailOk = await checkScopedRateLimit(emailBucket, "public_login", EMAIL_LIMIT);
  if (!emailOk) return false;

  const h = await headers();
  const ip = clientIpFromHeaders(h);
  const ipOk = await checkIpRateLimit(ip, IP_LIMIT);
  if (!ipOk) return false;

  const combined = `login_combo:${emailBucket}:${ip}`;
  return checkScopedRateLimit(combined, "public_login_combo", COMBINED_LIMIT);
}