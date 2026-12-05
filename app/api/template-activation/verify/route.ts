import { NextResponse } from "next/server";
import { verifyTemplateActivation } from "../../../../lib/template-activation/verify";
import { parseJsonBody } from "../../../../lib/http/parse-json";
import {
  checkIpRateLimit,
  checkScopedRateLimit,
} from "../../../../lib/rate-limit/ip-bucket";
import { isTrustProxyEnabled } from "../../../../lib/http/client-ip";
import { createHash } from "crypto";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("template_activation_token"))) {
    return NextResponse.json({ valid: false, reason: "module disabled" }, { status: 403 });
  }
  const parsed = await parseJsonBody<{
    domain?: string;
    token?: string;
    templateProductId?: string;
  }>(request);
  if (!parsed.ok) {
    return NextResponse.json({ valid: false, reason: "invalid json" }, { status: 400 });
  }
  const domain = String(parsed.data.domain ?? "").trim().toLowerCase();
  const token = String(parsed.data.token ?? "");
  const templateProductId = String(parsed.data.templateProductId ?? "");
  if (!domain || !token || !templateProductId) {
    return NextResponse.json({ valid: false, reason: "invalid" }, { status: 400 });
  }
  const domainScope = `dom:${domain}`;
  if (!(await checkScopedRateLimit(domainScope, "template_verify_domain", 120))) {
    return NextResponse.json({ valid: false, reason: "rate limit" }, { status: 429 });
  }
  const tokenKey = createHash("sha256").update(token).digest("hex").slice(0, 32);
  const tokenScope = `${domainScope}:tok:${tokenKey}`;
  if (!(await checkScopedRateLimit(tokenScope, "template_verify_token", 60))) {
    return NextResponse.json({ valid: false, reason: "rate limit" }, { status: 429 });
  }
  if (isTrustProxyEnabled()) {
    const { clientIpFromRequest } = await import("../../../../lib/http/client-ip");
    const ip = clientIpFromRequest(request);
    const bucket = `template_verify_ip:${ip}`;
    if (!(await checkIpRateLimit(bucket, 30))) {
      return NextResponse.json({ valid: false, reason: "rate limit" }, { status: 429 });
    }
  }
  const result = await verifyTemplateActivation({ domain, token, templateProductId });
  return NextResponse.json(result);
}