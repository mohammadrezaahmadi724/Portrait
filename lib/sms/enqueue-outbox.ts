import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { smsOptOuts, smsOutbox } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { normalizeSmsIrMobile } from "./normalize-mobile";

export async function enqueueSmsAction(input: {
  actionKey: string;
  mobile: string;
  parameters: Record<string, string>;
  dedupeKey: string;
  transactional?: boolean;
}) {
  if (!(await isModuleEnabled("sms"))) return;
  const db = getDb();
  if (!db) return;
  const mobile = normalizeSmsIrMobile(input.mobile);
  if (!mobile) return;
  if (!input.transactional) {
    const opt = await db
      .select()
      .from(smsOptOuts)
      .where(eq(smsOptOuts.mobile, mobile))
      .limit(1);
    if (opt[0]) return;
  }
  await db
    .insert(smsOutbox)
    .values({
      actionKey: input.actionKey,
      mobile,
      parametersJson: input.parameters,
      dedupeKey: input.dedupeKey,
      status: "pending",
    })
    .onConflictDoNothing({ target: smsOutbox.dedupeKey });
}