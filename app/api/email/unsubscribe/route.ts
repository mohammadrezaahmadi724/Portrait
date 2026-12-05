import { createHash } from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db/client";
import { emailSubscribers } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const token =
    (form && String(form.get("List-Unsubscribe") ?? "")) ||
    (await request.json().catch(() => ({}))).token;
  const raw = String(token ?? "").trim();
  if (!raw) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const hash = createHash("sha256").update(raw).digest("hex");
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 503 });
  await db
    .update(emailSubscribers)
    .set({ status: "unsubscribed" })
    .where(eq(emailSubscribers.unsubscribeTokenHash, hash));
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return new NextResponse("module disabled", { status: 403 });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!token) return new NextResponse("invalid", { status: 400 });
  await POST(
    new Request(request.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
  );
  return new NextResponse("انصراف ثبت شد.", { status: 200 });
}