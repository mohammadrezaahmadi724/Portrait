import type { PaymentGatewayAdapter } from "./gateway";

function disabled(key: string): PaymentGatewayAdapter {
  return {
    key,
    async initiate() {
      return { ok: false, error: `${key}: نیازمند بررسی` };
    },
    async verify() {
      return { ok: false, error: `${key}: نیازمند بررسی` };
    },
  };
}

/** نیازمند بررسی — مستند رسمی قبل از پیاده‌سازی */
export const creditGateway = disabled("credit");
export const snappPayGateway = disabled("snapp_pay");
export const otherGateways = disabled("other");