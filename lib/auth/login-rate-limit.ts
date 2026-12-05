import { createHash } from "crypto";
import { sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { checkIpRateLimit, checkScopedRateLimit } from "../rate-limit/ip-bucket";
import { clientIpFromHeaders } from "../http/client-ip";
import { headers } from "next/headers";

const GLOBAL_ATTEMPT_LIMIT = 300;
const GLOBAL_FAIL_LIMIT = 120;
const PER_EMAIL_FAIL_LIMIT = 25;

/** قبل از تلاش: فقط سقف حجم سراسری (بدون قفل ایمیل). */
export async function checkLoginAttemptVolume(): Promise<boolean> {
  return checkScopedRateLimit("login_vol_global", "login_attempt", GLOBAL_ATTEMPT_LIMIT);
}

export async function checkLoginRateLimits(_email: string): Promise<boolean> {
  return checkLoginAttemptVolume();
}

async function bumpBucket(key: string, action: string): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const fullKey = `scope:${action}:${key.slice(0, 120)}:${windowSlot}`;
  const rows = await db.execute(sql`
    INSERT INTO ip_rate_limits (bucket_key, count)
    VALUES (${fullKey}, 1)
    ON CONFLICT (bucket_key)
    DO UPDATE SET count = ip_rate_limits.count + 1
    RETURNING count
  `);
  return Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
}

/** فقط پس از ورود ناموفق؛ تأخیر فزاینده (حداکثر ۳ ثانیه). */
export async function applyLoginFailureBackoff(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const emailKey = createHash("sha256").update(normalized).digest("hex").slice(0, 16);
  const failCount = await bumpBucket(`login_fail:${emailKey}`, "login_fail_email");
  await bumpBucket("login_fail_global", "login_fail_global");

  const capped = Math.min(failCount, PER_EMAIL_FAIL_LIMIT);
  const delayMs = Math.min(capped * 80, 3000);
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs));
  }

  const h = await headers();
  const ip = clientIpFromHeaders(h);
  await checkIpRateLimit(ip, 80);
}

export async function isLoginFailureVolumeExceeded(): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const key = `scope:login_fail_global:login_fail_global:${windowSlot}`;
  const rows = await db.execute(sql`SELECT count FROM ip_rate_limits WHERE bucket_key = ${key} LIMIT 1`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count > GLOBAL_FAIL_LIMIT;
}