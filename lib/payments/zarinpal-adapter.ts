import type {
  PaymentGatewayAdapter,
  PaymentInitInput,
  PaymentInitResult,
  PaymentVerifyInput,
} from "./gateway";
import {
  classifyZarinpalVerifyCode,
  paymentAgeMinutes,
  ZARINPAL_MAX_AMOUNT_RIAL,
} from "./zarinpal-verify-codes";
import { zarinpalReconcileMinAgeMinutes } from "./zarinpal-env";

const ZARINPAL_API = {
  production: "https://api.zarinpal.com/pg/v4/payment",
  sandbox: "https://sandbox.zarinpal.com/pg/v4/payment",
};

/** مستند رسمی reverse: payment.zarinpal.com (نه api.zarinpal.com) */
const ZARINPAL_REVERSE_API = {
  production: "https://payment.zarinpal.com/pg/v4/payment",
  sandbox: "https://sandbox.zarinpal.com/pg/v4/payment",
};

const ZARINPAL_START = {
  production: "https://www.zarinpal.com/pg/StartPay",
  sandbox: "https://sandbox.zarinpal.com/pg/StartPay",
};

function creds() {
  const merchantId = process.env.ZARINPAL_MERCHANT_ID?.trim();
  const sandbox = process.env.ZARINPAL_SANDBOX === "true";
  if (!merchantId) {
    return null;
  }
  return { merchantId, sandbox };
}

export type ZarinpalVerifyOutcome =
  | { ok: true; refId: string; code: number }
  | { ok: false; failed: true; code?: number; error: string }
  | { ok: false; failed: false; code?: number; error: string; retry: true };

export async function zarinpalVerifyDetailed(
  input: PaymentVerifyInput & { paymentCreatedAt?: Date }
): Promise<ZarinpalVerifyOutcome> {
  const c = creds();
  if (!c) {
    return { ok: false, failed: true, error: "ZARINPAL_MERCHANT_ID not set" };
  }
  const base = c.sandbox ? ZARINPAL_API.sandbox : ZARINPAL_API.production;
  let res: Response;
  try {
    res = await fetch(`${base}/verify.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        merchant_id: c.merchantId,
        authority: input.authority,
        amount: Math.round(Number(input.amount)),
        currency: "IRR",
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    return {
      ok: false,
      failed: false,
      retry: true,
      error: e instanceof Error ? e.message : "network error",
    };
  }
  if (res.status >= 500) {
    return { ok: false, failed: false, retry: true, error: `http ${res.status}` };
  }
  const data = await res.json();
  const code = Number(data?.data?.code ?? data?.errors?.code);
  const kind = classifyZarinpalVerifyCode(code, {
    paymentAgeMinutes: input.paymentCreatedAt
      ? paymentAgeMinutes(input.paymentCreatedAt)
      : undefined,
    reconcileMinAgeMinutes: zarinpalReconcileMinAgeMinutes(),
  });
  if (kind === "success") {
    return { ok: true, refId: String(data.data.ref_id ?? ""), code };
  }
  const errMsg =
    data?.errors?.message ?? data?.data?.message ?? "zarinpal verify failed";
  if (kind === "failed") {
    return { ok: false, failed: true, code, error: errMsg };
  }
  return { ok: false, failed: false, retry: true, code, error: errMsg };
}

export function zarinpalStartPayUrl(authority: string): string {
  const sandbox = process.env.ZARINPAL_SANDBOX === "true";
  const startBase = sandbox ? ZARINPAL_START.sandbox : ZARINPAL_START.production;
  return `${startBase}/${authority}`;
}

export const zarinpalGateway: PaymentGatewayAdapter = {
  key: "zarinpal",

  async initiate(input: PaymentInitInput): Promise<PaymentInitResult> {
    const c = creds();
    if (!c) {
      return { ok: false, error: "ZARINPAL_MERCHANT_ID not set" };
    }
    if (input.amount > ZARINPAL_MAX_AMOUNT_RIAL) {
      return {
        ok: false,
        error: "amount exceeds Zarinpal maximum (100,000,000 tomans per official docs)",
      };
    }
    const base = c.sandbox ? ZARINPAL_API.sandbox : ZARINPAL_API.production;
    const startBase = c.sandbox ? ZARINPAL_START.sandbox : ZARINPAL_START.production;
    const res = await fetch(`${base}/request.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        merchant_id: c.merchantId,
        amount: Math.round(Number(input.amount)),
        currency: input.currency === "IRR" ? "IRR" : "IRT",
        description: input.description,
        callback_url: input.callbackUrl,
        metadata: input.mobile ? { mobile: input.mobile } : undefined,
      }),
    });
    const data = await res.json();
    const code = data?.data?.code ?? data?.errors?.code;
    if (code === 100 && data?.data?.authority) {
      const authority = data.data.authority as string;
      return {
        ok: true,
        authority,
        redirectUrl: `${startBase}/${authority}`,
      };
    }
    return {
      ok: false,
      error: data?.errors?.message ?? data?.data?.message ?? "zarinpal request failed",
    };
  },

  async verify(input: PaymentVerifyInput) {
    const out = await zarinpalVerifyDetailed(input);
    if (out.ok) {
      return { ok: true as const, refId: out.refId };
    }
    const err =
      out.ok === false ? out.error : "zarinpal verify failed";
    return { ok: false as const, error: err };
  },
};

export async function zarinpalReversePayment(authority: string): Promise<
  | { ok: true; code: number }
  | { ok: false; code?: number; error: string; retry?: boolean }
> {
  const c = creds();
  if (!c) {
    return { ok: false, error: "ZARINPAL_MERCHANT_ID not set" };
  }
  const base = c.sandbox ? ZARINPAL_REVERSE_API.sandbox : ZARINPAL_REVERSE_API.production;
  let res: Response;
  try {
    res = await fetch(`${base}/reverse.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ merchant_id: c.merchantId, authority }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "network",
      retry: true,
    };
  }
  const data = await res.json();
  const code = Number(data?.data?.code ?? data?.errors?.code);
  if (code === 100) return { ok: true, code };
  const errMsg = data?.errors?.message ?? data?.data?.message ?? "reverse failed";
  if (code === -52 || res.status >= 500) {
    return { ok: false, code, error: errMsg, retry: true };
  }
  return { ok: false, code, error: errMsg };
}