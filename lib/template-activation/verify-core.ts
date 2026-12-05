import { createHash } from "crypto";

function hashActivationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type ActivationTokenRow = {
  domain: string;
  tokenHash: string;
  templateProductId: string;
  active: boolean;
};

export function verifyTemplateActivationCore(input: {
  domain: string;
  token: string;
  templateProductId: string;
  moduleEnabled: boolean;
  rows: ActivationTokenRow[];
}): { valid: boolean; reason?: string } {
  if (!input.moduleEnabled) return { valid: false, reason: "module disabled" };
  const hash = hashActivationToken(input.token);
  const domain = input.domain.toLowerCase();
  const hit = input.rows.find(
    (r) =>
      r.domain === domain &&
      r.tokenHash === hash &&
      r.templateProductId === input.templateProductId &&
      r.active
  );
  return hit ? { valid: true } : { valid: false, reason: "not found" };
}

/** همان مسیر `verify.ts` پس از بارگذاری rows — برای تست بدون DB. */
export function verifyTemplateActivationFromRows(input: {
  domain: string;
  token: string;
  templateProductId: string;
  moduleEnabled: boolean;
  rows: ActivationTokenRow[];
}) {
  return verifyTemplateActivationCore(input);
}