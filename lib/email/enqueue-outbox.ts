import { getDb, type PortraitDbTx } from "../../db/client";
import { emailOutbox } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { isValidEmailAddress } from "./email-address";

async function moduleOk(kind: "transactional" | "marketing"): Promise<boolean> {
  if (kind === "marketing") return isModuleEnabled("email_marketing");
  return isModuleEnabled("email_transactional");
}

export async function enqueueEmailOutboxInTx(
  tx: PortraitDbTx,
  input: {
    kind: "transactional" | "marketing";
    toEmail: string;
    subject: string;
    bodyText: string;
    headersJson?: Record<string, string>;
    idempotencyKey: string;
  }
) {
  if (!(await moduleOk(input.kind))) return;
  if (!isValidEmailAddress(input.toEmail)) return;
  await tx
    .insert(emailOutbox)
    .values({
      kind: input.kind,
      toEmail: input.toEmail.toLowerCase(),
      subject: input.subject,
      bodyText: input.bodyText,
      headersJson: input.headersJson ?? {},
      idempotencyKey: input.idempotencyKey,
      status: "pending",
    })
    .onConflictDoNothing({ target: emailOutbox.idempotencyKey });
}

export async function enqueueEmailOutbox(input: {
  kind: "transactional" | "marketing";
  toEmail: string;
  subject: string;
  bodyText: string;
  headersJson?: Record<string, string>;
  idempotencyKey: string;
}) {
  if (!(await moduleOk(input.kind))) return;
  if (!isValidEmailAddress(input.toEmail)) return;
  const db = getDb();
  if (!db) return;
  await db
    .insert(emailOutbox)
    .values({
      kind: input.kind,
      toEmail: input.toEmail.toLowerCase(),
      subject: input.subject,
      bodyText: input.bodyText,
      headersJson: input.headersJson ?? {},
      idempotencyKey: input.idempotencyKey,
      status: "pending",
    })
    .onConflictDoNothing({ target: emailOutbox.idempotencyKey });
}