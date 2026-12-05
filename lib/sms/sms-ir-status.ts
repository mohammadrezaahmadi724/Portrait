/** طبق جدول کدهای بازگشتی sms.ir — docs-quotes.md */
export type SmsIrSendDisposition = "success" | "retry" | "permanent_fail" | "credit_stop";

export function classifySmsIrStatus(status: number, httpStatus: number): SmsIrSendDisposition {
  if (httpStatus === 429) return "retry";
  if (status === 0) return "retry";
  if (status === 1) return "success";
  if (status === 20) return "retry";
  if (status === 102) return "credit_stop";
  if (status === 113 || status === 114) return "permanent_fail";
  return "permanent_fail";
}

export const SMS_PARAM_MAX_LEN = 25;