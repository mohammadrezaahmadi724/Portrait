import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "portrait_session";
export const SESSION_COOKIE_PATH = "/panel";

export type SessionPayload = {
  sid: string;
  uid: string;
  exp: number;
  /** Session secret token (signed in cookie; compared as sha256 to DB token_hash) */
  stk: string;
};

function getSessionSecret(): string | null {
  const s = process.env.SESSION_SECRET;
  return s && s.trim().length >= 16 ? s.trim() : null;
}

function sign(payload: SessionPayload): string | null {
  const secret = getSessionSecret();
  if (!secret) {
    return null;
  }
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token: string): SessionPayload | null {
  const secret = getSessionSecret();
  if (!secret) {
    return null;
  }
  const [body, sig] = token.split(".");
  if (!body || !sig) {
    return null;
  }
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!payload.sid || !payload.uid || !payload.exp || !payload.stk) {
      return null;
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function createSessionToken(
  userId: string,
  sessionId: string,
  sessionSecretToken: string,
  ttlSeconds = 86400 * 7
): string | null {
  const payload: SessionPayload = {
    sid: sessionId,
    uid: userId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    stk: sessionSecretToken,
  };
  return sign(payload);
}

export async function readSessionFromCookies(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return verify(token);
}

export function newSessionId(): string {
  return randomBytes(24).toString("hex");
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: SESSION_COOKIE_PATH,
    secure: process.env.NODE_ENV === "production",
    maxAge: maxAgeSeconds,
  };
}