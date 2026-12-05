import { eq, sql } from "drizzle-orm";
import { getDb } from "../../db/client";
import { safeErrorForStorage } from "../log/safe-error-log";
import { internalQueueJobs } from "../../db/schema";

const LOCK_TTL_MS = 5 * 60 * 1000;

type ClaimedJobRow = typeof internalQueueJobs.$inferSelect;

function mapClaimedQueueRow(raw: Record<string, unknown>): ClaimedJobRow {
  const payload =
    typeof raw.payload === "string"
      ? (JSON.parse(raw.payload) as Record<string, unknown>)
      : ((raw.payload as Record<string, unknown>) ?? {});
  const parseDate = (v: unknown) => {
    if (v == null) return null;
    if (v instanceof Date) return v;
    return new Date(String(v));
  };
  return {
    id: String(raw.id),
    jobType: String(raw.job_type ?? raw.jobType),
    payload,
    status: String(raw.status),
    attempts: Number(raw.attempts ?? 0),
    maxAttempts: Number(raw.max_attempts ?? raw.maxAttempts ?? 5),
    lockedAt: parseDate(raw.locked_at ?? raw.lockedAt),
    lockedBy: (raw.locked_by ?? raw.lockedBy ?? null) as string | null,
    runAfter: parseDate(raw.run_after ?? raw.runAfter) ?? new Date(),
    lastError: (raw.last_error ?? raw.lastError ?? null) as string | null,
    dedupeKey: (raw.dedupe_key ?? raw.dedupeKey ?? null) as string | null,
    createdAt: parseDate(raw.created_at ?? raw.createdAt) ?? new Date(),
    updatedAt: parseDate(raw.updated_at ?? raw.updatedAt) ?? new Date(),
  };
}

export async function enqueueJob(
  jobType: string,
  payload: Record<string, unknown> = {},
  runAfter = new Date(),
  dedupeKey?: string
): Promise<string | null> {
  const db = getDb();
  if (!db) {
    return null;
  }
  const rows = await db
    .insert(internalQueueJobs)
    .values({
      jobType,
      dedupeKey,
      payload,
      runAfter,
      status: "pending",
    })
    .onConflictDoNothing({
      target: [internalQueueJobs.jobType, internalQueueJobs.dedupeKey],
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
          AND attempts < max_attempts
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

  const rows = result as unknown as Record<string, unknown>[];
  const first = rows[0];
  return first ? mapClaimedQueueRow(first) : null;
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

export async function requeueJobModuleDisabled(id: string, delayMs = 300_000) {
  const db = getDb();
  if (!db) return;
  const runAfter = new Date(Date.now() + delayMs);
  await db.execute(sql`
    UPDATE internal_queue_jobs
    SET status = 'pending',
        locked_at = NULL,
        locked_by = NULL,
        attempts = GREATEST(attempts - 1, 0),
        run_after = ${runAfter},
        updated_at = ${new Date()}
    WHERE id = ${id}
  `);
}

export async function rescheduleJob(id: string, delayMs: number, error?: string) {
  const db = getDb();
  if (!db) return;
  const runAfter = new Date(Date.now() + delayMs);
  await db
    .update(internalQueueJobs)
    .set({
      status: "pending",
      runAfter,
      lastError: error != null ? safeErrorForStorage(error) : null,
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
      lastError: safeErrorForStorage(error),
      lockedAt: null,
      lockedBy: null,
      updatedAt: new Date(),
    })
    .where(eq(internalQueueJobs.id, id));
}