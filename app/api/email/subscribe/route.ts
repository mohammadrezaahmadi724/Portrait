import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db/client";
import { emailSubscribers } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { enqueueEmailOutbox } from "../../../../lib/email/enqueue-outbox";
import { getSiteUrl } from "../../../../lib/site-url";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 320);
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "invalid email" }, { status: 400 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 503 });
  const confirmRaw = randomBytes(24).toString("hex");
  const unsubRaw = randomBytes(24).toString("hex");
  const confirmHash = createHash("sha256").update(confirmRaw).digest("hex");
  const unsubHash = createHash("sha256").update(unsubRaw).digest("hex");
  const existing = await db
    .select()
    .from(emailSubscribers)
    .where(eq(emailSubscribers.email, email))
    .limit(1);
  if (existing[0]?.status === "confirmed") {
    return NextResponse.json({ ok: true, message: "already subscribed" });
  }
  if (existing[0]) {
    await db
      .update(emailSubscribers)
      .set({
        status: "pending",
        confirmTokenHash: confirmHash,
        unsubscribeTokenHash: unsubHash,
        consentSource: "api_subscribe",
        consentedAt: new Date(),
      })
      .where(eq(emailSubscribers.id, existing[0].id));
  } else {
    await db.insert(emailSubscribers).values({
      email,
      status: "pending",
      confirmTokenHash: confirmHash,
      unsubscribeTokenHash: unsubHash,
      consentSource: "api_subscribe",
      consentedAt: new Date(),
    });
  }
  const confirmUrl = `${getSiteUrl()}/api/email/confirm?token=${confirmRaw}`;
  await enqueueEmailOutbox({
    kind: "transactional",
    toEmail: email,
    subject: "تأیید اشتراک ایمیل",
    bodyText: `برای تأیید اشتراک باز کنید: ${confirmUrl}`,
    idempotencyKey: `email-confirm:${confirmHash}`,
  });
  return NextResponse.json({ ok: true });
}