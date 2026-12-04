import { eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { internalQueueJobs } from "../../db/schema";

const LOCK_TTL_MS = 5 * 60 * 1000;

type ClaimedJobRow = typeof internalQueueJobs.$inferSelect;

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

export async function claimNextJob(workerId: string): Promise<ClaimedJobRow | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const now = new Date();
  const staleLock = new Date(Date.now() - LOCK_TTL_MS);

  const result = await db.execute(sql`
    WITH picked AS (
      SELECT id
      FROM internal_queue_jobs
      WHERE (
        (status = 'pending' AND run_after <= ${now})
        OR (
          status = 'processing'
          AND locked_at IS NOT NULL
          AND locked_at <= ${staleLock}
        )
      )
      ORDER BY run_after ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    UPDATE internal_queue_jobs AS j
    SET
      status = 'processing',
      locked_at = ${now},
      locked_by = ${workerId},
      attempts = j.attempts + 1,
      updated_at = ${now}
    FROM picked
    WHERE j.id = picked.id
    RETURNING j.*
  `);

  const rows = result as unknown as ClaimedJobRow[];
  return rows[0] ?? null;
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
  const rows = await db
    .select()
    .from(internalQueueJobs)
    .where(eq(internalQueueJobs.id, id))
    .limit(1);
  const job = rows[0];
  if (!job) {
    return;
  }
  const maxAttempts = job.maxAttempts ?? 5;
  const nextStatus = job.attempts >= maxAttempts ? "failed" : "pending";
  await db
    .update(internalQueueJobs)
    .set({
      status: nextStatus,
      lastError: error,
      lockedAt: null,
      lockedBy: null,
      updatedAt: new Date(),
    })
    .where(eq(internalQueueJobs.id, id));
}