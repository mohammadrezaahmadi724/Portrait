import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { isModuleEnabled } from "../modules/registry";
import { listUnsubscribeHeaders } from "./list-unsubscribe-headers";
import { isValidEmailAddress, sanitizeEmailHeaders } from "./email-address";

export { listUnsubscribeHeaders };

let cachedTransport: Transporter | null | undefined;

function smtpUrl(): string | null {
  const url = process.env.SMTP_URL?.trim();
  return url || null;
}

function getTransport(): Transporter | null {
  if (cachedTransport !== undefined) return cachedTransport;
  const url = smtpUrl();
  if (!url) {
    cachedTransport = null;
    return null;
  }
  try {
    cachedTransport = nodemailer.createTransport({
      url,
      disableFileAccess: true,
      disableUrlAccess: true,
      connectionTimeout: 60_000,
      greetingTimeout: 30_000,
      socketTimeout: 90_000,
    });
  } catch {
    cachedTransport = null;
  }
  return cachedTransport;
}

export function resetSmtpTransportCacheForTests() {
  cachedTransport = undefined;
}

async function sendModuleOk(kind: "marketing" | "transactional"): Promise<boolean> {
  if (kind === "marketing") return isModuleEnabled("email_marketing");
  return isModuleEnabled("email_transactional");
}

export async function sendEmailViaSmtp(input: {
  to: string;
  subject: string;
  bodyText: string;
  headers?: Record<string, string>;
  moduleKind: "marketing" | "transactional";
}): Promise<{ ok: true; messageId?: string } | { ok: false; error: string }> {
  if (!(await sendModuleOk(input.moduleKind))) {
    return { ok: false, error: "module disabled" };
  }
  if (process.env.EMAIL_SEND_ENABLED !== "true") {
    return { ok: false, error: "EMAIL_SEND_ENABLED not true" };
  }
  if (!isValidEmailAddress(input.to)) {
    return { ok: false, error: "invalid recipient" };
  }
  const from = process.env.EMAIL_FROM?.trim();
  if (!from) {
    return { ok: false, error: "EMAIL_FROM not set" };
  }
  const transport = getTransport();
  if (!transport) {
    return { ok: false, error: "SMTP_URL invalid or missing" };
  }
  const headers = sanitizeEmailHeaders(input.headers);
  try {
    const info = await transport.sendMail({
      from,
      to: input.to,
      subject: sanitizeEmailHeaders({ s: input.subject })?.s ?? input.subject,
      text: input.bodyText,
      headers,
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
  return sendEmailViaSmtp({ ...input, moduleKind: "transactional" });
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
    moduleKind: "marketing",
  });
}