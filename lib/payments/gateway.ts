export type PaymentInitInput = {
  orderId: string;
  amount: bigint;
  currency: string;
  description: string;
  callbackUrl: string;
  mobile?: string;
};

export type PaymentInitResult =
  | { ok: true; authority: string; redirectUrl: string }
  | { ok: false; error: string };

export type PaymentVerifyInput = {
  authority: string;
  amount: bigint;
};

export type PaymentVerifyResult =
  | { ok: true; refId: string }
  | { ok: false; error: string };

export interface PaymentGatewayAdapter {
  key: string;
  initiate(input: PaymentInitInput): Promise<PaymentInitResult>;
  verify(input: PaymentVerifyInput): Promise<PaymentVerifyResult>;
}