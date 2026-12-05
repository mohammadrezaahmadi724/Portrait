import { NextResponse } from "next/server";
import { getDb } from "../../../db/client";
import { checkInMemoryRateLimit } from "../../../lib/api/liveness-rate-limit";
import { cronBearerAuthorized, evaluateReadiness } from "../../../lib/api/readiness";

export async function GET(request: Request) {
  if (!checkInMemoryRateLimit("health_ready", 120, 15 * 60_000)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 503 });
  }

  try {
    const db = getDb();
    const { healthy, public: pub, detailed } = await evaluateReadiness(db);
    const showDetails = cronBearerAuthorized(request, process.env.CRON_SECRET);
    const body = showDetails ? detailed : pub;
    const status = healthy ? 200 : 503;

    return NextResponse.json(body, {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ ok: false, database: { ping: false } }, { status: 503 });
  }
}