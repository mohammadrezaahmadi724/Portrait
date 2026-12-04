import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopSchedules } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

type WeeklyJson = Record<string, { open?: string; close?: string }[]>;

function parseTime(t: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(t.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export async function isShopSalesOpen(now = new Date()): Promise<{
  open: boolean;
  reason?: string;
}> {
  if (!(await isModuleEnabled("store"))) {
    return { open: false, reason: "store module disabled" };
  }
  const db = getDb();
  if (!db) {
    return { open: false, reason: "database not configured" };
  }
  const rows = await db.select().from(shopSchedules).limit(1);
  const schedule = rows[0];
  if (!schedule) {
    return { open: true };
  }
  if (schedule.forcedClosed) {
    return { open: false, reason: "forced_closed" };
  }
  const weekly = (schedule.weeklyJson ?? {}) as WeeklyJson;
  const dayKey = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][
    now.getDay()
  ]!;
  const windows = weekly[dayKey] ?? [];
  const minutes = now.getHours() * 60 + now.getMinutes();
  for (const w of windows) {
    if (!w.open || !w.close) continue;
    const o = parseTime(w.open);
    const c = parseTime(w.close);
    if (o == null || c == null) continue;
    if (minutes >= o && minutes < c) {
      return { open: true };
    }
  }
  return { open: false, reason: "outside_hours" };
}

export async function assertShopAcceptsOrders() {
  const gate = await isShopSalesOpen();
  if (!gate.open) {
    const err = new Error(gate.reason ?? "shop closed");
    (err as Error & { code: string }).code = "shop_closed";
    throw err;
  }
}