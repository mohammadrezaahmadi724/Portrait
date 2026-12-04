import { getDb } from "../../db/client";
import { notificationOutbox } from "../../db/schema";

export async function sendSmsIr(input: {
  recipient: string;
  body: string;
  metadata?: Record<string, unknown>;
}) {
  const apiKey = process.env.SMS_IR_API_KEY?.trim();
  const send = Boolean(apiKey);
  const db = getDb();
  if (!db) return { sent: false, reason: "no db" };
  await db.insert(notificationOutbox).values({
    channel: "sms",
    recipient: input.recipient,
    body: input.body,
    status: send ? "queued" : "skipped",
    metadata: {
      provider: "sms.ir",
      send,
      ...input.metadata,
      ...(send ? {} : { log: "ارسال نشد — SMS_IR_API_KEY نیست" }),
    },
  });
  return { sent: send, reason: send ? "queued" : "SMS_IR_API_KEY missing" };
}

export async function sendEmail(input: {
  recipient: string;
  subject: string;
  body: string;
}) {
  const smtp = process.env.SMTP_URL?.trim();
  const send = Boolean(smtp);
  const db = getDb();
  if (!db) return { sent: false, reason: "no db" };
  await db.insert(notificationOutbox).values({
    channel: "email",
    recipient: input.recipient,
    subject: input.subject,
    body: input.body,
    status: send ? "queued" : "skipped",
    metadata: {
      send,
      ...(send ? {} : { log: "ارسال نشد — SMTP_URL نیست" }),
    },
  });
  return { sent: send, reason: send ? "queued" : "SMTP_URL missing" };
}