import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db/client";
import { emailSubscribers } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { enqueueEmailOutbox } from "../../../../lib/email/enqueue-outbox";
import { getSiteUrl } from "../../../../lib/site-url";
import { isValidEmailAddress } from "../../../../lib/email/email-address";
import { storedUnsubscribeHashForSubscriber } from "../../../../lib/email/unsubscribe-token";
import {
  checkIpRateLimit,
  checkScopedRateLimit,
} from "../../../../lib/rate-limit/ip-bucket";
import { isTrustProxyEnabled, clientIpFromRequest } from "../../../../lib/http/client-ip";
import { readSessionFromCookies } from "../../../../lib/auth/session-cookie";
import { logServerWarn } from "../../../../lib/log/safe-error-log";

function confirmTtlHours(): number | null {
  const raw = process.env.EMAIL_CONFIRM_TOKEN_TTL_HOURS?.trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function POST(request: Request) {
  if (!(await isModuleEnabled("email_marketing"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 320);
  if (!isValidEmailAddress(email)) {
    return NextResponse.json({ error: "invalid email" }, { status: 400 });
  }
  const emailHash = createHash("sha256").update(email).digest("hex").slice(0, 24);
  if (!(await checkScopedRateLimit(`email_sub_addr:${emailHash}`, "email_subscribe_addr", 5))) {
    return NextResponse.json({ error: "rate limit" }, { status: 429 });
  }
  const session = await readSessionFromCookies();
  if (session?.uid) {
    if (
      !(await checkScopedRateLimit(
        `email_sub_uid:${session.uid}`,
        "email_subscribe_user",
        10
      ))
    ) {
      return NextResponse.json({ error: "rate limit" }, { status: 429 });
    }
  }
  if (isTrustProxyEnabled()) {
    const ip = clientIpFromRequest(request);
    if (!(await checkIpRateLimit(`email_sub_ip:${ip}`, 15))) {
      return NextResponse.json({ error: "rate limit" }, { status: 429 });
    }
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 503 });
  const confirmRaw = randomBytes(24).toString("hex");
  const confirmHash = createHash("sha256").update(confirmRaw).digest("hex");
  const existing = await db
    .select()
    .from(emailSubscribers)
    .where(eq(emailSubscribers.email, email))
    .limit(1);
  if (existing[0]?.status === "confirmed") {
    return NextResponse.json({ ok: true, message: "already subscribed" });
  }
  const ttl = confirmTtlHours();
  const confirmExpiresAt =
    ttl != null ? new Date(Date.now() + ttl * 3600_000) : undefined;
  let subscriberId: string;
  if (existing[0]) {
    subscriberId = existing[0].id;
    const unsubHash = storedUnsubscribeHashForSubscriber(subscriberId, email);
    const recentKey = `email-confirm:${confirmHash}`;
    await db
      .update(emailSubscribers)
      .set({
        status: "pending",
        confirmTokenHash: confirmHash,
        confirmExpiresAt: confirmExpiresAt ?? null,
        ...(unsubHash ? { unsubscribeTokenHash: unsubHash } : {}),
        consentSource: "api_subscribe",
        consentedAt: null,
      })
      .where(eq(emailSubscribers.id, existing[0].id));
    const globalOk = await checkScopedRateLimit(
      "email_subscribe_global",
      "email_subscribe_confirm_global",
      200
    );
    if (!globalOk) {
      logServerWarn("email_subscribe", "global confirm cap — skip enqueue only");
      return NextResponse.json({ error: "confirm busy" }, { status: 429 });
    }
    await enqueueEmailOutbox({
      kind: "transactional",
      toEmail: email,
      subject: "تأیید اشتراک ایمیل",
      bodyText: `برای تأیید اشتراک باز کنید: ${getSiteUrl()}/api/email/confirm?token=${confirmRaw}`,
      idempotencyKey: recentKey,
    });
  } else {
    const placeholderHash = createHash("sha256").update(`pending:${confirmHash}`).digest("hex");
    const [row] = await db
      .insert(emailSubscribers)
      .values({
        email,
        status: "pending",
        confirmTokenHash: confirmHash,
        confirmExpiresAt: confirmExpiresAt ?? null,
        unsubscribeTokenHash: placeholderHash,
        consentSource: "api_subscribe",
      })
      .returning();
    subscriberId = row.id;
    const unsubHash = storedUnsubscribeHashForSubscriber(subscriberId, email);
    if (unsubHash) {
      await db
        .update(emailSubscribers)
        .set({ unsubscribeTokenHash: unsubHash })
        .where(eq(emailSubscribers.id, subscriberId));
    }
    const globalOkInsert = await checkScopedRateLimit(
      "email_subscribe_global",
      "email_subscribe_confirm_global",
      200
    );
    if (!globalOkInsert) {
      logServerWarn("email_subscribe", "global confirm cap — skip enqueue only");
      return NextResponse.json({ error: "confirm busy" }, { status: 429 });
    }
    await enqueueEmailOutbox({
      kind: "transactional",
      toEmail: email,
      subject: "تأیید اشتراک ایمیل",
      bodyText: `برای تأیید اشتراک باز کنید: ${getSiteUrl()}/api/email/confirm?token=${confirmRaw}${
        confirmExpiresAt ? `\n(انقضا: ${confirmExpiresAt.toISOString()})` : ""
      }`,
      idempotencyKey: `email-confirm:${confirmHash}`,
    });
  }
  return NextResponse.json({ ok: true });
}