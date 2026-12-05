export const OTP_CHANNELS = ["email", "sms"] as const;
export type OtpChannel = (typeof OTP_CHANNELS)[number];

export const OTP_PURPOSES = [
  "login",
  "signup",
  "password_reset",
  "sensitive_action",
] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];

export type OtpFlowFlags = {
  login: boolean;
  signup: boolean;
  password_reset: boolean;
  sensitive_action: boolean;
};

export type OtpAdminConfig = {
  emailEnabled: boolean;
  smsEnabled: boolean;
  flows: OtpFlowFlags;
  codeLength: number;
  ttlSeconds: number;
  maxAttempts: number;
  resendSeconds: number;
  dailyCapPerDestination: number;
};

export const OTP_CONFIG_DEFAULTS: OtpAdminConfig = {
  emailEnabled: false,
  smsEnabled: false,
  flows: {
    login: false,
    signup: false,
    password_reset: false,
    sensitive_action: false,
  },
  codeLength: 6,
  ttlSeconds: 300,
  maxAttempts: 5,
  resendSeconds: 60,
  dailyCapPerDestination: 20,
};