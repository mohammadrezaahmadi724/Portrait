import nodemailer from "nodemailer";
import { isModuleEnabled } from "../modules/registry";
import { listUnsubscribeHeaders } from "./list-unsubscribe-headers";

export { listUnsubscribeHeaders };

let cachedTransport: nodemailer.Transporter | null | undefined;

function smtpUrl(): string | null {
  const url = process.env.SMTP_URL?.trim();
  return url || null;
}

function getTransport(): nodemailer.Transporter | null {
  if (cachedTransport !== undefined) return cachedTransport;
  const url = smtpUrl();
  if (!url) {
    cachedTransport = null;
    return null;
  }
  try {
    cachedTransport = nodemailer.createTransport(url);
  } catch {
    cachedTransport = null;
  }
  return cachedTransport;
}

export function resetSmtpTransportCacheForTests() {
  cachedTransport = undefined;
}

export async function sendEmailViaSmtp(input: {
  to: string;
  subject: string;
  bodyText: string;
  headers?: Record<string, string>;
}): Promise<{ ok: true; messageId?: string } | { ok: false; error: string }> {
  if (!(await isModuleEnabled("email_marketing"))) {
    return { ok: false, error: "module disabled" };
  }
  if (process.env.EMAIL_SEND_ENABLED !== "true") {
    return { ok: false, error: "EMAIL_SEND_ENABLED not true" };
  }
  const transport = getTransport();
  if (!transport) {
    return { ok: false, error: "SMTP_URL invalid or missing" };
  }
  try {
    const info = await transport.sendMail({
      to: input.to,
      subject: input.subject,
      text: input.bodyText,
      headers: input.headers,
    });
    return { ok: true, messageId: info.messageId };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "send failed";
    return { ok: false, error: msg.replace(/smtp:\/\/[^@\s]+@/gi, "smtp://***@") };
  }
}

/** تراکنشی — بدون List-Unsubscribe */
export async function sendEmailTransactional(input: {
  to: string;
  subject: string;
  bodyText: string;
  headers?: Record<string, string>;
}) {
  return sendEmailViaSmtp(input);
}

/** بازاریابی — با List-Unsubscribe اختیاری */
export async function sendEmailMarketing(input: {
  to: string;
  subject: string;
  bodyText: string;
  unsubscribeUrl: string;
}) {
  const headers = listUnsubscribeHeaders(input.unsubscribeUrl);
  return sendEmailViaSmtp({
    to: input.to,
    subject: input.subject,
    bodyText: input.bodyText,
    headers,
  });
}