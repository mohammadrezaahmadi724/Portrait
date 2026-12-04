function parseTrustProxyHops(): number | null {
  const raw = process.env.TRUST_PROXY_HOPS?.trim();
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return null;
  return n;
}

function clientIpFromForwardedList(forwarded: string, hops: number): string {
  const parts = forwarded
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "unknown";
  const idx = Math.max(0, parts.length - 1 - hops);
  return parts[idx] ?? parts[0] ?? "unknown";
}

function clientIpTrusted(headers: Headers): string {
  const hops = parseTrustProxyHops();
  if (hops == null) return "misconfigured_proxy";
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const xff = headers.get("x-forwarded-for");
  if (!xff) return "unknown";
  return clientIpFromForwardedList(xff, hops);
}

/** بدون TRUST_PROXY از remote address استفاده نکنید؛ bucket جدا per socket نداریم */
export function clientIpFromRequest(request: Request): string {
  if (process.env.TRUST_PROXY === "true") {
    return clientIpTrusted(request.headers);
  }
  return `untrusted:${request.headers.get("host") ?? "local"}`;
}

export function clientIpFromHeaders(headers: Headers): string {
  if (process.env.TRUST_PROXY === "true") {
    return clientIpTrusted(headers);
  }
  return "untrusted";
}