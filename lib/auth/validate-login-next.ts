const ALLOWED_PREFIXES = ["/panel", "/portrait-shop", "/portrait-cms", "/login"];

export function sanitizeLoginNextPath(next: string | null | undefined, origin: string): string {
  const fallback = "/panel";
  const raw = String(next ?? "").trim();
  if (!raw) return fallback;
  if (raw.includes("\\") || /[\u0000-\u001F\u007F]/.test(raw)) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;

  let parsed: URL;
  try {
    parsed = new URL(raw, origin);
  } catch {
    return fallback;
  }

  const base = new URL(origin);
  if (parsed.origin !== base.origin) return fallback;
  if (parsed.pathname.includes("\\")) return fallback;

  const pathname = parsed.pathname;
  if (!ALLOWED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return fallback;
  }
  return `${pathname}${parsed.search}${parsed.hash}`;
}