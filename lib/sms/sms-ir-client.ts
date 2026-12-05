import { isModuleEnabled } from "../modules/registry";
import { normalizeSmsIrMobile } from "./normalize-mobile";
import { SMS_PARAM_MAX_LEN, classifySmsIrStatus } from "./sms-ir-status";

const BASE = "https://api.sms.ir/v1";

function apiKey(): string | null {
  return process.env.SMS_IR_API_KEY?.trim() || null;
}

function sendEnabled(): boolean {
  return (
    process.env.SMS_IR_SEND_ENABLED === "true" &&
    Boolean(apiKey()) &&
    Boolean(process.env.SMS_IR_LINE_NUMBER?.trim())
  );
}

export async function smsIrSendVerify(input: {
  mobile: string;
  templateId: number;
  parameters: { name: string; value: string }[];
}): Promise<
  | { ok: true; messageId: string; disposition: "success" }
  | { ok: false; disposition: ReturnType<typeof classifySmsIrStatus>; error: string }
> {
  if (!(await isModuleEnabled("sms"))) {
    return { ok: false, disposition: "permanent_fail", error: "module disabled" };
  }
  if (!sendEnabled()) {
    return { ok: false, disposition: "permanent_fail", error: "SMS_IR_SEND_ENABLED not configured" };
  }
  const mobile = normalizeSmsIrMobile(input.mobile);
  if (!mobile) {
    return { ok: false, disposition: "permanent_fail", error: "invalid mobile" };
  }
  for (const p of input.parameters) {
    if (p.value.length > SMS_PARAM_MAX_LEN) {
      return {
        ok: false,
        disposition: "permanent_fail",
        error: `parameter ${p.name} exceeds ${SMS_PARAM_MAX_LEN}`,
      };
    }
  }
  const sandbox = process.env.SMS_IR_SANDBOX === "true";
  const base = sandbox ? "https://api.sms.ir/v1" : BASE;
  let res: Response;
  try {
    res = await fetch(`${base}/send/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-API-KEY": apiKey()!,
      },
      body: JSON.stringify({
        mobile,
        templateId: input.templateId,
        parameters: input.parameters,
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    return {
      ok: false,
      disposition: "retry",
      error: e instanceof Error ? e.message : "network",
    };
  }
  let body: { status?: number; message?: string; data?: { messageId?: number } } = {};
  try {
    body = await res.json();
  } catch {
    return { ok: false, disposition: "retry", error: "invalid json" };
  }
  const status = Number(body.status ?? 0);
  const disposition = classifySmsIrStatus(status, res.status);
  if (disposition === "success") {
    return {
      ok: true,
      messageId: String(body.data?.messageId ?? ""),
      disposition: "success",
    };
  }
  return {
    ok: false,
    disposition,
    error: body.message ?? `status ${status}`,
  };
}

/** GET /send/{messageId} — polling تحویل */
export async function smsIrGetSendStatus(messageId: string) {
  if (!(await isModuleEnabled("sms")) || !apiKey()) {
    return null;
  }
  const res = await fetch(`${BASE}/send/${encodeURIComponent(messageId)}`, {
    headers: { "X-API-KEY": apiKey()!, Accept: "application/json" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) return null;
  return res.json();
}