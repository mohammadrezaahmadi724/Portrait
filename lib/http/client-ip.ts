function ipFromForwarded(forwarded: string | null): string {
  if (!forwarded) return "direct";
  return forwarded.split(",")[0]?.trim() || "unknown";
}

export function clientIpFromRequest(request: Request): string {
  if (process.env.TRUST_PROXY === "true") {
    return ipFromForwarded(request.headers.get("x-forwarded-for"));
  }
  return "direct";
}

export function clientIpFromHeaders(headers: Headers): string {
  if (process.env.TRUST_PROXY === "true") {
    return ipFromForwarded(headers.get("x-forwarded-for"));
  }
  return "direct";
}