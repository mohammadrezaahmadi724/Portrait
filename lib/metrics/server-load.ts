import os from "os";
import { getDb } from "../../db/client";
import { serverLoadSnapshots } from "../../db/schema";

export function captureProcessMetrics() {
  const mem = process.memoryUsage();
  const load = os.loadavg();
  return {
    rss: mem.rss,
    heapUsed: mem.heapUsed,
    external: mem.external,
    load1: load[0],
    load5: load[1],
    load15: load[2],
    freemem: os.freemem(),
    totalmem: os.totalmem(),
    capturedAt: new Date().toISOString(),
  };
}

export async function persistServerLoadSnapshot() {
  const metrics = captureProcessMetrics();
  const db = getDb();
  if (!db) return metrics;
  await db
    .insert(serverLoadSnapshots)
    .values({
      id: "current",
      status: "measured",
      note: JSON.stringify(metrics),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: serverLoadSnapshots.id,
      set: {
        status: "measured",
        note: JSON.stringify(metrics),
        updatedAt: new Date(),
      },
    });
  return metrics;
}