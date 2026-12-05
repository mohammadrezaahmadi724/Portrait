import { NextResponse } from "next/server";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { confirmEmailSubscriber } from "../../../../lib/email/subscriber-token";

async function emailConfirmAllowed() {
  const marketing = await isModuleEnabled("email_marketing");
  const transactional = await isModuleEnabled("email_transactional");
  return marketing || transactional;
}

function confirmFormHtml(token: string) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head><meta charset="utf-8"><title>تأیید اشتراک ایمیل</title></head>
<body>
<p>برای تأیید اشتراک ایمیل دکمه زیر را بزنید.</p>
<form method="post" action="/api/email/confirm">
<input type="hidden" name="token" value="${token.replace(/"/g, "&quot;")}" />
<button type="submit">تأیید اشتراک</button>
</form>
</body></html>`;
}

export async function GET(request: Request) {
  if (!(await emailConfirmAllowed())) {
    return new NextResponse("module disabled", { status: 403 });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!token) return new NextResponse("invalid", { status: 400 });
  return new NextResponse(confirmFormHtml(token), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function POST(request: Request) {
  if (!(await emailConfirmAllowed())) {
    return new NextResponse("module disabled", { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const token = String(form?.get("token") ?? "").trim();
  if (!token) return new NextResponse("invalid", { status: 400 });
  const out = await confirmEmailSubscriber(token);
  if (!out.ok) {
    return new NextResponse(out.status === 404 ? "نامعتبر یا منقضی" : "خطا", {
      status: out.status,
    });
  }
  return new NextResponse("اشتراک ایمیل تأیید شد.", { status: 200 });
}