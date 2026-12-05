import { randomInt } from "crypto";
import { enqueueEmailOutbox } from "../../email/enqueue-outbox";
import { enqueueSmsAction } from "../../sms/enqueue-outbox";
import { maskOtpDestination } from "./hash";

/**
 * SMS.ir verify template: needs review — full production wiring expects
 * `sms_templates.action_key = auth_otp` in panel SMS or env `SMS_IR_TEMPLATE_ID`.
 */
export function resolveOtpSmsTemplateEnv(): number | null {
  const raw = process.env.SMS_IR_TEMPLATE_ID?.trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function generateNumericOtpCode(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += String(randomInt(0, 10));
  }
  return out;
}

export async function sendOtpEmail(destination: string, code: string, purpose: string): Promise<void> {
  const masked = maskOtpDestination(destination);
  await enqueueEmailOutbox({
    kind: "transactional",
    toEmail: destination,
    subject: "کد یک‌بارمصرف Portrait",
    bodyText: `کد شما: ${code}\n\nهدف: ${purpose}\nاین کد را با کسی به اشتراک نگذارید.`,
    idempotencyKey: `otp-email-${purpose}-${masked}-${Date.now()}`,
  });
}

export async function sendOtpSms(mobile: string, code: string, purpose: string): Promise<void> {
  const templateEnv = resolveOtpSmsTemplateEnv();
  if (!templateEnv) {
    console.warn(
      `[portrait] OTP SMS skipped for ${maskOtpDestination(mobile)} — SMS_IR_TEMPLATE_ID not set (needs review)`
    );
    return;
  }
  await enqueueSmsAction({
    actionKey: "auth_otp",
    mobile,
    parameters: { Code: code, code, purpose },
    dedupeKey: `otp-sms-${purpose}-${mobile}-${Date.now()}`,
    transactional: true,
  });
}