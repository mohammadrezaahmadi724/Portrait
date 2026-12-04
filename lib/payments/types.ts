export type ZarinpalCallbackOk = {
  ok: true;
  orderId: string;
  duplicate?: boolean;
  refId?: string;
};

export type ZarinpalCallbackFail = {
  ok: false;
  status: number;
  error: string;
  errorCode?: string;
};

export type ZarinpalCallbackResult = ZarinpalCallbackOk | ZarinpalCallbackFail;

export type FinalizePaymentOk = {
  ok: true;
  duplicate?: boolean;
  orderId: string;
};

export type FinalizePaymentFail = {
  ok: false;
  status: number;
  error: string;
};

export type FinalizePaymentResult = FinalizePaymentOk | FinalizePaymentFail | null;