export type CspMode = "report-only" | "enforce" | "off";

export function resolveCspMode(): CspMode {
  const raw = process.env.CSP_MODE?.trim().toLowerCase();
  if (raw === "enforce") return "enforce";
  if (raw === "off") return "off";
  return "report-only";
}

export function buildContentSecurityPolicy(opts: { mode: CspMode }): string {
  const reportUri = "/api/csp-report";
  const base = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self'",
    `report-uri ${reportUri}`,
  ].join("; ");
  if (opts.mode === "report-only") {
    return base;
  }
  return base.replace("script-src 'self'", "script-src 'self'");
}