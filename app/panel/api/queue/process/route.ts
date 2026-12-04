import { NextResponse } from "next/server";
import { processQueueBatch } from "../../../../../lib/jobs/process-queue";
import { isModuleEnabled } from "../../../../../lib/modules/registry";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("queue_cron"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not set" }, { status: 503 });
  }
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const worker = request.headers.get("x-worker-id") ?? "cron";
  const results = await processQueueBatch(worker, 10);
  return NextResponse.json({ processed: results });
}