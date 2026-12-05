import { getDb } from "../../db/client";
import { emailOutbox } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export async function enqueueEmailOutbox(input: {
  kind: "transactional" | "marketing";
  toEmail: string;
  subject: string;
  bodyText: string;
  headersJson?: Record<string, string>;
  idempotencyKey: string;
}) {
  if (!(await isModuleEnabled("email_marketing"))) return;
  const db = getDb();
  if (!db) return;
  await db
    .insert(emailOutbox)
    .values({
      kind: input.kind,
      toEmail: input.toEmail,
      subject: input.subject,
      bodyText: input.bodyText,
      headersJson: input.headersJson ?? {},
      idempotencyKey: input.idempotencyKey,
      status: "pending",
    })
    .onConflictDoNothing({ target: emailOutbox.idempotencyKey });
}