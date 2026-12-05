import { NextResponse } from "next/server";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { unsubscribeByTokenHash } from "../../../../lib/email/subscriber-token";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const form = await request.formData().catch(() => null);
  if (form) {
    if (String(form.get("List-Unsubscribe") ?? "") !== "One-Click") {
      return NextResponse.json({ error: "invalid one-click body" }, { status: 400 });
    }
  } else {
    const json = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (String(json["List-Unsubscribe"] ?? "") !== "One-Click") {
      return NextResponse.json({ error: "invalid one-click body" }, { status: 400 });
    }
  }
  const out = await unsubscribeByTokenHash(token);
  if (!out.ok) return NextResponse.json({ error: "no db" }, { status: 503 });
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return new NextResponse("module disabled", { status: 403 });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!token) return new NextResponse("invalid", { status: 400 });
  const html = `<!DOCTYPE html><html lang="fa"><head><meta charset="utf-8"><title>انصراف ایمیل</title></head><body>
<p>برای لغو اشتراک ایمیل، تأیید کنید.</p>
<form method="post" action="/api/email/unsubscribe?token=${encodeURIComponent(token)}">
<input type="hidden" name="List-Unsubscribe" value="One-Click" />
<button type="submit">تأیید انصراف</button>
</form></body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}