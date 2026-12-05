import { NextResponse } from "next/server";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { confirmEmailSubscriber } from "../../../../lib/email/subscriber-token";

export async function GET(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return new NextResponse("module disabled", { status: 403 });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!token) return new NextResponse("invalid", { status: 400 });
  const out = await confirmEmailSubscriber(token);
  if (!out.ok) return new NextResponse(out.status === 404 ? "نامعتبر یا منقضی" : "خطا", { status: out.status });
  return new NextResponse("اشتراک ایمیل تأیید شد.", { status: 200 });
}