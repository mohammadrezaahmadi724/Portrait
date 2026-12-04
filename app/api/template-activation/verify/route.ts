import { NextResponse } from "next/server";
import { verifyTemplateActivation } from "../../../../lib/template-activation/verify";

export async function POST(request: Request) {
  const body = await request.json();
  const domain = String(body.domain ?? "");
  const token = String(body.token ?? "");
  const templateProductId = String(body.templateProductId ?? "");
  if (!domain || !token || !templateProductId) {
    return NextResponse.json({ valid: false, reason: "invalid" }, { status: 400 });
  }
  const result = await verifyTemplateActivation({ domain, token, templateProductId });
  return NextResponse.json(result);
}