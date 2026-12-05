import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { templateActivationTokens } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import { hashActivationToken } from "./token-hash";
import { verifyTemplateActivationFromRows } from "./verify-core";

export { hashActivationToken };

export async function verifyTemplateActivation(input: {
  domain: string;
  token: string;
  templateProductId: string;
}): Promise<{ valid: boolean; reason?: string }> {
  const moduleEnabled = await isModuleEnabled("template_activation_token");
  const db = getDb();
  if (!db) {
    return verifyTemplateActivationFromRows({
      ...input,
      moduleEnabled,
      rows: [],
    });
  }
  const hash = hashActivationToken(input.token);
  const rows = await db
    .select({
      domain: templateActivationTokens.domain,
      tokenHash: templateActivationTokens.tokenHash,
      templateProductId: templateActivationTokens.templateProductId,
      active: templateActivationTokens.active,
    })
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
  return verifyTemplateActivationFromRows({
    ...input,
    moduleEnabled,
    rows,
  });
}