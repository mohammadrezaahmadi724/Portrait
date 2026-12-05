import { buildContentSecurityPolicy, resolveCspMode } from "./csp-policy";

export function applySecurityHeaders(headers: Headers): void {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const mode = resolveCspMode();
  if (mode !== "off") {
    const policy = buildContentSecurityPolicy({ mode });
    if (mode === "report-only") {
      headers.set("Content-Security-Policy-Report-Only", policy);
    } else {
      headers.set("Content-Security-Policy", policy);
    }
  }
  if (process.env.NODE_ENV === "production" && process.env.SITE_URL?.startsWith("https")) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
}