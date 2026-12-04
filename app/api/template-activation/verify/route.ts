import { NextResponse } from "next/server";
import { verifyTemplateActivation } from "../../../../lib/template-activation/verify";
import { parseJsonBody } from "../../../../lib/http/parse-json";
import { checkIpRateLimit } from "../../../../lib/rate-limit/ip-bucket";

export async function POST(request: Request) {
  const { clientIpFromRequest } = await import("../../../../lib/http/client-ip");
  const ip = clientIpFromRequest(request);
  const bucket = `template_verify:${ip}:${new Date().toISOString().slice(0, 16)}`;
  if (!(await checkIpRateLimit(bucket, 30))) {
    return NextResponse.json({ valid: false, reason: "rate limit" }, { status: 429 });
  }
  const parsed = await parseJsonBody<{
    domain?: string;
    token?: string;
    templateProductId?: string;
  }>(request);
  if (!parsed.ok) {
    return NextResponse.json({ valid: false, reason: "invalid json" }, { status: 400 });
  }
  const domain = String(parsed.data.domain ?? "");
  const token = String(parsed.data.token ?? "");
  const templateProductId = String(parsed.data.templateProductId ?? "");
  if (!domain || !token || !templateProductId) {
    return NextResponse.json({ valid: false, reason: "invalid" }, { status: 400 });
  }
  const result = await verifyTemplateActivation({ domain, token, templateProductId });
  return NextResponse.json(result);
}