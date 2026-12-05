import { NextResponse } from "next/server";
import { getDb } from "../../../db/client";
import { cspViolationReports } from "../../../db/schema";
import { checkInMemoryRateLimit } from "../../../lib/api/liveness-rate-limit";
import { safeErrorForLog } from "../../../lib/log/safe-error-log";

export async function POST(request: Request) {
  if (!checkInMemoryRateLimit("csp_report", 60, 15 * 60_000)) {
    return new NextResponse(null, { status: 429 });
  }
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const report = (body as { "csp-report"?: Record<string, string> })?.["csp-report"] ?? {};
  const db = getDb();
  if (db) {
    try {
      await db.insert(cspViolationReports).values({
        documentUri: String(report["document-uri"] ?? "").slice(0, 500),
        violatedDirective: String(report["violated-directive"] ?? "").slice(0, 200),
        blockedUri: String(report["blocked-uri"] ?? "").slice(0, 500),
        summaryJson: {
          line: report["line-number"],
          col: report["column-number"],
        },
      });
    } catch (e) {
      console.error(safeErrorForLog(e));
    }
  }
  return new NextResponse(null, { status: 204 });
}