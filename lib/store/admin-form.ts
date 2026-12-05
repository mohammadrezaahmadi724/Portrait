import { OrderEngineError } from "./order-errors";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PRODUCT_TYPES = new Set([
  "subscription",
  "template",
  "digital",
  "sim_card",
  "gift_card",
  "virtual_number",
  "ai_account",
]);

export const CURRENCIES = new Set(["IRR", "USD"]);

export function parseSlug(slug: string) {
  const s = slug.trim().toLowerCase();
  if (!SLUG_RE.test(s)) {
    throw new OrderEngineError("invalid", "invalid slug", 400);
  }
  return s;
}

export function parseProductType(v: string) {
  const t = v.trim();
  if (!PRODUCT_TYPES.has(t)) {
    throw new OrderEngineError("invalid", "invalid productType", 400);
  }
  return t;
}

export function parseCurrency(v: string) {
  const c = v.trim().toUpperCase();
  if (!CURRENCIES.has(c)) {
    throw new OrderEngineError("invalid", "invalid currency", 400);
  }
  return c;
}

export function parsePositiveBigInt(raw: string, field: string): bigint {
  const t = raw.trim();
  if (!/^\d+$/.test(t)) {
    throw new OrderEngineError("invalid", `${field} invalid`, 400);
  }
  try {
    const n = BigInt(t);
    if (n < BigInt(1)) {
      throw new OrderEngineError("invalid", `${field} must be >= 1`, 400);
    }
    return n;
  } catch {
    throw new OrderEngineError("invalid", `${field} invalid`, 400);
  }
}

export function parseOptionalPositiveInt(raw: string | null): number | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) {
    throw new OrderEngineError("invalid", "invalid integer", 400);
  }
  return n;
}

export type WeeklySchedule = Record<
  string,
  { open?: string; close?: string; closed?: boolean }
>;

export function parseWeeklyJson(raw: string): WeeklySchedule {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new OrderEngineError("invalid", "weeklyJson invalid json", 400);
  }
  if (parsed == null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new OrderEngineError("invalid", "weeklyJson must be object", 400);
  }
  return parsed as WeeklySchedule;
}

export function parsePositiveRate(raw: string): string {
  const t = raw.trim();
  if (!/^\d+(\.\d+)?$/.test(t) || Number(t) <= 0) {
    throw new OrderEngineError("invalid", "fx rate must be positive", 400);
  }
  return t;
}