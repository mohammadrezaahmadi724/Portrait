import { NextResponse } from "next/server";
import { checkInMemoryRateLimit } from "../../../lib/api/liveness-rate-limit";
import { applySecurityHeaders } from "../../../lib/security/response-headers";

export async function GET() {
  if (!checkInMemoryRateLimit("health_liveness", 600, 15 * 60_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const headers = new Headers({
    "Cache-Control": "no-store",
  });
  applySecurityHeaders(headers);
  return NextResponse.json({ ok: true }, { status: 200, headers });
}