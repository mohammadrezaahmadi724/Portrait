import { createHash } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { templateActivationTokens } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export function hashActivationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function verifyTemplateActivation(input: {
  domain: string;
  token: string;
  templateProductId: string;
}): Promise<{ valid: boolean; reason?: string }> {
  if (!(await isModuleEnabled("template_activation_token"))) {
    return { valid: false, reason: "module disabled" };
  }
  const db = getDb();
  if (!db) return { valid: false, reason: "no db" };
  const hash = hashActivationToken(input.token);
  const rows = await db
    .select()
    .from(templateActivationTokens)
    .where(
      and(
        eq(templateActivationTokens.domain, input.domain.toLowerCase()),
        eq(templateActivationTokens.tokenHash, hash),
        eq(templateActivationTokens.templateProductId, input.templateProductId),
        eq(templateActivationTokens.active, true)
      )
    )
    .limit(1);
  return rows[0] ? { valid: true } : { valid: false, reason: "not found" };
}