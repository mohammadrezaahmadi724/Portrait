import { eq, and, lte, isNull, or, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { internalQueueJobs } from "../../db/schema";

const LOCK_TTL_MS = 5 * 60 * 1000;

export async function enqueueJob(
  jobType: string,
  payload: Record<string, unknown> = {},
  runAfter = new Date()
): Promise<string | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .insert(internalQueueJobs)
    .values({
      jobType,
      payload,
      runAfter,
      status: "pending",
    })
    .returning({ id: internalQueueJobs.id });
  return rows[0]?.id ?? null;
}

export async function claimNextJob(workerId: string) {
  const db = getDb();
  if (!db) {
    return null;
  }
  const now = new Date();
  const staleLock = new Date(Date.now() - LOCK_TTL_MS);
  const candidates = await db
    .select()
    .from(internalQueueJobs)
    .where(
      and(
        eq(internalQueueJobs.status, "pending"),
        lte(internalQueueJobs.runAfter, now),
        or(
          isNull(internalQueueJobs.lockedAt),
          lte(internalQueueJobs.lockedAt, staleLock)
        )
      )
    )
    .orderBy(internalQueueJobs.runAfter)
    .limit(1);
  const job = candidates[0];
  if (!job) {
    return null;
  }
  const updated = await db
    .update(internalQueueJobs)
    .set({
      status: "processing",
      lockedAt: now,
      lockedBy: workerId,
      attempts: sql`${internalQueueJobs.attempts} + 1`,
      updatedAt: now,
    })
    .where(
      and(
        eq(internalQueueJobs.id, job.id),
        eq(internalQueueJobs.status, "pending")
      )
    )
    .returning();
  return updated[0] ?? null;
}

export async function completeJob(id: string) {
  const db = getDb();
  if (!db) {
    return;
  }
  await db
    .update(internalQueueJobs)
    .set({
      status: "done",
      lockedAt: null,
      lockedBy: null,
      updatedAt: new Date(),
    })
    .where(eq(internalQueueJobs.id, id));
}

export async function failJob(id: string, error: string) {
  const db = getDb();
  if (!db) {
    return;
  }
  await db
    .update(internalQueueJobs)
    .set({
      status: "pending",
      lastError: error,
      lockedAt: null,
      lockedBy: null,
      updatedAt: new Date(),
    })
    .where(eq(internalQueueJobs.id, id));
}