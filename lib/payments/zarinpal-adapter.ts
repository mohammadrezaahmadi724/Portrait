import type {
  PaymentGatewayAdapter,
  PaymentInitInput,
  PaymentInitResult,
  PaymentVerifyInput,
  PaymentVerifyResult,
} from "./gateway";

const ZARINPAL_API = {
  production: "https://api.zarinpal.com/pg/v4/payment",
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

export const zarinpalGateway: PaymentGatewayAdapter = {
  key: "zarinpal",

  async initiate(input: PaymentInitInput): Promise<PaymentInitResult> {
    const c = creds();
    if (!c) {
      return { ok: false, error: "ZARINPAL_MERCHANT_ID not set" };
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

  async verify(input: PaymentVerifyInput): Promise<PaymentVerifyResult> {
    const c = creds();
    if (!c) {
      return { ok: false, error: "ZARINPAL_MERCHANT_ID not set" };
    }
    const base = c.sandbox ? ZARINPAL_API.sandbox : ZARINPAL_API.production;
    const res = await fetch(`${base}/verify.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        merchant_id: c.merchantId,
        authority: input.authority,
        amount: Math.round(Number(input.amount)),
        currency: "IRR",
      }),
    });
    const data = await res.json();
    const code = data?.data?.code;
    if (code === 100 || code === 101) {
      return { ok: true, refId: String(data.data.ref_id ?? "") };
    }
    return {
      ok: false,
      error: data?.errors?.message ?? data?.data?.message ?? "zarinpal verify failed",
    };
  },
};