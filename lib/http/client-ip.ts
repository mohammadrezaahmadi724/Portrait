function parseTrustProxyHops(): number | null {
  const raw = process.env.TRUST_PROXY_HOPS?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return null;
  return n;
}

export function clientIpFromForwardedList(forwarded: string, hops: number): string {
  const parts = forwarded
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "unknown";
  const idx = Math.max(0, parts.length - hops);
  return parts[idx] ?? parts[parts.length - 1] ?? "unknown";
}

function clientIpTrusted(headers: Headers): string {
  const hops = parseTrustProxyHops();
  if (hops == null) return "misconfigured_proxy";
  if (process.env.TRUST_REAL_IP_HEADER === "true") {
    const real = headers.get("x-real-ip")?.trim();
    if (real) return real;
  }
  const xff = headers.get("x-forwarded-for");
  if (!xff) return "unknown";
  return clientIpFromForwardedList(xff, hops);
}

export function isTrustProxyEnabled(): boolean {
  return process.env.TRUST_PROXY === "true";
}

export function clientIpFromRequest(request: Request): string {
  if (isTrustProxyEnabled()) {
    return clientIpTrusted(request.headers);
  }
  return "ip_untrusted";
}

export function clientIpFromHeaders(headers: Headers): string {
  if (isTrustProxyEnabled()) {
    return clientIpTrusted(headers);
  }
  return "ip_untrusted";
}