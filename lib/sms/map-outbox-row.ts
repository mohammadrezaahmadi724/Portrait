import type { smsOutbox } from "../../db/schema";

export type SmsOutboxRow = typeof smsOutbox.$inferSelect;

export function mapSmsOutboxRow(raw: Record<string, unknown>): SmsOutboxRow {
  const pickDate = (v: unknown) => {
    if (v == null) return null;
    if (v instanceof Date) return v;
    return new Date(String(v));
  };
  return {
    id: String(raw.id),
    actionKey: String(raw.action_key ?? raw.actionKey ?? ""),
    mobile: String(raw.mobile ?? ""),
    parametersJson: (raw.parameters_json ?? raw.parametersJson ?? {}) as Record<string, string>,
    dedupeKey: (raw.dedupe_key ?? raw.dedupeKey ?? null) as string | null,
    status: String(raw.status ?? "pending"),
    providerMessageId: (raw.provider_message_id ?? raw.providerMessageId ?? null) as string | null,
    providerStatus: (raw.provider_status ?? raw.providerStatus ?? null) as string | null,
    lastError: (raw.last_error ?? raw.lastError ?? null) as string | null,
    attempts: Number(raw.attempts ?? 0),
    runAfter: pickDate(raw.run_after ?? raw.runAfter) ?? new Date(),
    lockedUntil: pickDate(raw.locked_until ?? raw.lockedUntil),
    createdAt: pickDate(raw.created_at ?? raw.createdAt) ?? new Date(),
    updatedAt: pickDate(raw.updated_at ?? raw.updatedAt) ?? new Date(),
  };
}