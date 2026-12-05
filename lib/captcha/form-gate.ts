import { isModuleEnabled } from "../modules/registry";
import { isCaptchaRequiredForForm, type CaptchaFormKey } from "./settings";
import { shouldSkipCaptcha } from "./skip-policy";

export type CaptchaGateResult =
  | { ok: true; skipped: true }
  | { ok: true; skipped: false }
  | { ok: false; reason: "disabled" | "missing" | "invalid" };

export async function validateAltchaForForm(
  form: CaptchaFormKey,
  payload: string | null | undefined
): Promise<CaptchaGateResult> {
  const moduleEnabled = await isModuleEnabled("captcha");
  const formRequired = moduleEnabled ? await isCaptchaRequiredForForm(form) : false;
  if (shouldSkipCaptcha(moduleEnabled, formRequired)) {
    return { ok: true, skipped: true };
  }
  const { altchaHmacSecret, verifyAltchaPayload } = await import("./altcha");
  if (!altchaHmacSecret()) {
    return { ok: false, reason: "disabled" };
  }
  if (!payload?.trim()) {
    return { ok: false, reason: "missing" };
  }
  const valid = await verifyAltchaPayload(payload);
  return valid ? { ok: true, skipped: false } : { ok: false, reason: "invalid" };
}