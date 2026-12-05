import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ANON_SESSION_COOKIE = "portrait_anon";
const COOKIE_PATH = "/";

type AnonPayload = { aid: string; exp: number };

function secret(): string | null {
  const s = process.env.SESSION_SECRET?.trim();
  return s && s.length >= 16 ? s : null;
}

function sign(payload: AnonPayload): string | null {
  const sec = secret();
  if (!sec) return null;
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", sec).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token: string): AnonPayload | null {
  const sec = secret();
  if (!sec) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", sec).update(body).digest("base64url");
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as AnonPayload;
    if (!payload.aid || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function readAnonymousSessionId(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(ANON_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verify(token)?.aid ?? null;
}

/** ایجاد یا تمدید کوکی ناشناس امضاشده — بدون DB */
export async function ensureAnonymousSessionCookie(): Promise<string | null> {
  const existing = await readAnonymousSessionId();
  if (existing) return existing;
  const sec = secret();
  if (!sec) return null;
  const aid = randomBytes(16).toString("hex");
  const token = sign({ aid, exp: Math.floor(Date.now() / 1000) + 86400 * 30 });
  if (!token) return null;
  const jar = await cookies();
  jar.set(ANON_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: COOKIE_PATH,
    secure: process.env.NODE_ENV === "production",
    maxAge: 86400 * 30,
  });
  return aid;
}