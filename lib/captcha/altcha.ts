import { createChallenge, sha, verifySolution, type Challenge, type Solution } from "altcha/lib";
const USED_KEY = Symbol.for("portrait.altchaUsed.v1");

type UsedEntry = { expiresAt: number };

function usedMap(): Map<string, UsedEntry> {
  if (!globalThis[USED_KEY]) {
    globalThis[USED_KEY] = new Map<string, UsedEntry>();
  }
  return globalThis[USED_KEY] as Map<string, UsedEntry>;
}

function pruneUsed() {
  const now = Date.now();
  for (const [k, v] of usedMap()) {
    if (v.expiresAt <= now) usedMap().delete(k);
  }
}

export function altchaHmacSecret(): string | null {
  const s = process.env.ALTCHA_HMAC_SECRET?.trim();
  return s || null;
}

export async function createAltchaChallengeJson(): Promise<Challenge | null> {
  const secret = altchaHmacSecret();
  if (!secret) return null;
  return createChallenge({
    algorithm: "SHA-256",
    deriveKey: sha.deriveKey,
    hmacSignatureSecret: secret,
    cost: 100_000,
    expiresAt: Date.now() + 10 * 60_000,
  });
}

function decodeAltchaPayloadString(raw: string): string {
  const t = raw.trim();
  if (!t.startsWith("eyJ")) return t;
  try {
    return Buffer.from(t, "base64url").toString("utf8");
  } catch {
    try {
      return Buffer.from(t, "base64").toString("utf8");
    } catch {
      return t;
    }
  }
}

function parseAltchaPayload(raw: string): { challenge: Challenge; solution: Solution } | null {
  try {
    const data = JSON.parse(decodeAltchaPayloadString(raw)) as {
      challenge?: Challenge;
      solution?: Solution;
      parameters?: Challenge["parameters"];
      signature?: string;
    };
    if (data.challenge?.parameters && data.solution) {
      return { challenge: data.challenge, solution: data.solution };
    }
    if (data.parameters && data.solution) {
      return {
        challenge: { parameters: data.parameters, signature: data.signature },
        solution: data.solution,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyAltchaPayload(raw: string | null | undefined): Promise<boolean> {
  const secret = altchaHmacSecret();
  if (!secret || !raw?.trim()) return false;
  const parsed = parseAltchaPayload(raw.trim());
  if (!parsed) return false;

  const challengeId = `${parsed.challenge.parameters.salt}:${parsed.challenge.parameters.nonce}`;
  pruneUsed();
  if (usedMap().has(challengeId)) return false;

  const result = await verifySolution({
    challenge: parsed.challenge,
    solution: parsed.solution,
    deriveKey: sha.deriveKey,
    hmacSignatureSecret: secret,
  });
  if (!result.verified || result.expired) return false;

  usedMap().set(challengeId, { expiresAt: Date.now() + 15 * 60_000 });
  return true;
}
