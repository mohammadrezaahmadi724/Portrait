import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { processQueueBatch } from "../../../../../lib/jobs/process-queue";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import { ensureRecurringJobs } from "../../../../../lib/jobs/ensure-recurring";

function bearerOk(header: string | null, secret: string): boolean {
  if (!header?.startsWith("Bearer ")) return false;
  const token = header.slice("Bearer ".length);
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(secret, "utf8");
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!(await isModuleEnabled("queue_cron"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not set" }, { status: 503 });
  }
  if (!bearerOk(request.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  await ensureRecurringJobs();
  const worker = request.headers.get("x-worker-id") ?? "cron";
  const results = await processQueueBatch(worker, 10);
  return NextResponse.json({ processed: results });
}