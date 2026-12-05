import { createHash } from "crypto";
import { sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { checkIpRateLimit } from "../rate-limit/ip-bucket";
import { clientIpFromHeaders } from "../http/client-ip";
import { headers } from "next/headers";

import {
  GLOBAL_FAIL_ALERT_THRESHOLD,
  PER_EMAIL_FAIL_LIMIT,
  loginEmailBackoffDelayMs,
} from "./login-rate-limit-policy";

export { loginEmailBackoffDelayMs } from "./login-rate-limit-policy";

/** همیشه اجازهٔ تلاش ورود؛ بدون سقف سراسری روی مسیر موفق */
export async function checkLoginRateLimits(_email: string): Promise<boolean> {
  return true;
}

/** @deprecated دیگر برای مسدود کردن ورود استفاده نمی‌شود */
export async function isLoginFailureVolumeExceeded(): Promise<boolean> {
  return false;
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

async function warnGlobalLoginFailures(globalFails: number): Promise<void> {
  if (globalFails < GLOBAL_FAIL_ALERT_THRESHOLD) return;
  if (globalFails % 10 !== 0) return;
  console.warn(
    `[portrait] login_fail_global threshold exceeded (count=${globalFails}); review abuse — valid logins are not blocked`
  );
}

/** فقط پس از ورود ناموفق؛ تأخیر فقط برای همان ایمیل؛ IP وقتی TRUST_PROXY فعال است */
export async function applyLoginFailureBackoff(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const emailKey = createHash("sha256").update(normalized).digest("hex").slice(0, 16);
  const failCount = await bumpBucket(`login_fail:${emailKey}`, "login_fail_email");
  const globalFails = await bumpBucket("login_fail_global", "login_fail_global");
  await warnGlobalLoginFailures(globalFails);

  const delayMs = loginEmailBackoffDelayMs(failCount);
  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, delayMs));
  }

  const h = await headers();
  const ip = clientIpFromHeaders(h);
  const ipAllowed = await checkIpRateLimit(ip, 80);
  if (!ipAllowed) {
    await new Promise((r) => setTimeout(r, 1500));
  }
}