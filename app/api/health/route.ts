import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "../../../db/client";
import { listModules } from "../../../lib/modules/registry";
import { collectEnvValidationIssues } from "../../../lib/env/validate-env";
import { checkScopedRateLimit } from "../../../lib/rate-limit/ip-bucket";

export async function GET(request: Request) {
  if (!(await checkScopedRateLimit("health", "health", 120))) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const db = getDb();
  let dbOk = false;
  if (db) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      await db.execute(sql`SELECT 1`);
      clearTimeout(timer);
      dbOk = true;
    } catch {
      dbOk = false;
    }
  }

  const modules = await listModules();
  const envIssues = await collectEnvValidationIssues();
  const healthy = dbOk && envIssues.missingRequired.length === 0;

  return NextResponse.json(
    {
      ok: healthy,
      version: process.env.npm_package_version ?? "portrait",
      database: { ping: dbOk },
      modules: modules.map((m) => ({ key: m.key, enabled: m.enabled })),
      env: {
        missingRequired: envIssues.missingRequired,
        missingOptional: envIssues.missingOptional,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}