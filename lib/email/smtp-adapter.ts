import { isModuleEnabled } from "../modules/registry";
import { listUnsubscribeHeaders } from "./list-unsubscribe-headers";

export { listUnsubscribeHeaders };

/** آداپتور خاموش — نصب nodemailer «نیازمند تصمیم» است */
export async function sendEmailTransactional(_input: {
  to: string;
  subject: string;
  bodyText: string;
  headers?: Record<string, string>;
}): Promise<{ ok: false; error: string }> {
  if (!(await isModuleEnabled("email_marketing"))) {
    return { ok: false, error: "module disabled" };
  }
  if (process.env.EMAIL_SEND_ENABLED !== "true" || !process.env.SMTP_URL?.trim()) {
    return { ok: false, error: "EMAIL_SEND_ENABLED/SMTP_URL not configured" };
  }
  return { ok: false, error: "smtp driver not installed — نیازمند تصمیم" };
}
