import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { authOtpCodes } from "../../../db/schema";
import { checkScopedRateLimit } from "../../rate-limit/ip-bucket";
import { isModuleEnabled } from "../../modules/registry";
import { loadOtpAdminConfig, isOtpFlowEnabled } from "./config";
import { generateNumericOtpCode, sendOtpEmail, sendOtpSms } from "./send-channels";
import { hashOtpCode, maskOtpDestination, otpCodeMatchesStored, otpHmacKey } from "./hash";
import type { OtpChannel, OtpPurpose } from "./types";

export type IssueOtpResult =
  | { ok: true; resendAfter: Date }
  | { ok: false; code: "disabled" | "config" | "rate" | "resend" | "db" };

export type VerifyOtpResult =
  | { ok: true }
  | { ok: false; code: "disabled" | "missing" | "expired" | "attempts" | "invalid" | "config" };

function normalizeDestination(destination: string, channel: OtpChannel): string {
  const d = destination.trim();
  return channel === "email" ? d.toLowerCase() : d;
}

export async function issueOtpCode(input: {
  destination: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  userId?: string | null;
}): Promise<IssueOtpResult> {
  if (!(await isModuleEnabled("auth_otp"))) return { ok: false, code: "disabled" };
  if (!otpHmacKey()) return { ok: false, code: "config" };
  const config = await loadOtpAdminConfig();
  if (!isOtpFlowEnabled(config, input.purpose)) return { ok: false, code: "disabled" };
  if (input.channel === "email" && !config.emailEnabled) return { ok: false, code: "disabled" };
  if (input.channel === "sms" && !config.smsEnabled) return { ok: false, code: "disabled" };

  const destination = normalizeDestination(input.destination, input.channel);
  const destKey = `${destination}:${input.purpose}`;
  const daySlot = new Date().toISOString().slice(0, 10);
  const dailyOk = await checkScopedRateLimit(
    `otp_day:${destKey}:${daySlot}`,
    "otp_daily",
    config.dailyCapPerDestination
  );
  if (!dailyOk) return { ok: false, code: "rate" };

  const db = getDb();
  if (!db) return { ok: false, code: "db" };

  const now = new Date();
  const [latest] = await db
    .select()
    .from(authOtpCodes)
    .where(and(eq(authOtpCodes.destination, destination), eq(authOtpCodes.purpose, input.purpose)))
    .orderBy(desc(authOtpCodes.createdAt))
    .limit(1);
  if (latest && latest.resendAfter > now && !latest.consumedAt) {
    return { ok: false, code: "resend" };
  }

  const code = generateNumericOtpCode(config.codeLength);
  const codeHash = hashOtpCode(code, destination, input.purpose);
  const expiresAt = new Date(now.getTime() + config.ttlSeconds * 1000);
  const resendAfter = new Date(now.getTime() + config.resendSeconds * 1000);

  await db.transaction(async (tx) => {
    await tx
      .update(authOtpCodes)
      .set({ consumedAt: now })
      .where(
        and(
          eq(authOtpCodes.destination, destination),
          eq(authOtpCodes.purpose, input.purpose),
          isNull(authOtpCodes.consumedAt)
        )
      );
    await tx.insert(authOtpCodes).values({
      userId: input.userId ?? null,
      destination,
      channel: input.channel,
      purpose: input.purpose,
      codeHash,
      expiresAt,
      resendAfter,
    });
  });

  if (input.channel === "email") {
    await sendOtpEmail(destination, code, input.purpose);
  } else {
    await sendOtpSms(destination, code, input.purpose);
  }

  console.info(
    `[portrait] OTP issued channel=${input.channel} purpose=${input.purpose} dest=${maskOtpDestination(destination)}`
  );

  return { ok: true, resendAfter };
}

export async function verifyOtpCode(input: {
  destination: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  code: string;
}): Promise<VerifyOtpResult> {
  if (!(await isModuleEnabled("auth_otp"))) return { ok: false, code: "disabled" };
  if (!otpHmacKey()) return { ok: false, code: "config" };

  const destination = normalizeDestination(input.destination, input.channel);
  const db = getDb();
  if (!db) return { ok: false, code: "missing" };

  const [row] = await db
    .select()
    .from(authOtpCodes)
    .where(
      and(
        eq(authOtpCodes.destination, destination),
        eq(authOtpCodes.purpose, input.purpose),
        isNull(authOtpCodes.consumedAt)
      )
    )
    .orderBy(desc(authOtpCodes.createdAt))
    .limit(1);

  if (!row) return { ok: false, code: "missing" };
  if (row.expiresAt <= new Date()) return { ok: false, code: "expired" };

  const config = await loadOtpAdminConfig();
  if (row.attemptCount >= config.maxAttempts) return { ok: false, code: "attempts" };

  const valid = otpCodeMatchesStored(input.code.trim(), destination, input.purpose, row.codeHash);
  if (!valid) {
    await db
      .update(authOtpCodes)
      .set({ attemptCount: row.attemptCount + 1 })
      .where(eq(authOtpCodes.id, row.id));
    return { ok: false, code: "invalid" };
  }

  await db
    .update(authOtpCodes)
    .set({ consumedAt: new Date() })
    .where(eq(authOtpCodes.id, row.id));

  return { ok: true };
}