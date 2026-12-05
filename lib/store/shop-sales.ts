import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { shopSchedules } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";
import type { PortraitDbTx } from "../../db/client";
import { OrderEngineError } from "./order-errors";

type WeeklyJson = Record<string, { open?: string; close?: string }[]>;

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

function tehranClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tehran",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const map: Record<string, (typeof DAY_KEYS)[number]> = {
    Sun: "sun",
    Mon: "mon",
    Tue: "tue",
    Wed: "wed",
    Thu: "thu",
    Fri: "fri",
    Sat: "sat",
  };
  return { dayKey: map[weekday] ?? "sun", minutes: hour * 60 + minute };
}

function parseTime(t: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(t.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

async function evaluateSchedule(
  schedule: typeof shopSchedules.$inferSelect | undefined,
  now = new Date()
): Promise<{ open: boolean; reason?: string }> {
  if (!(await isModuleEnabled("store"))) {
    return { open: false, reason: "store module disabled" };
  }
  if (!schedule) {
    return { open: false, reason: "no_schedule" };
  }
  if (schedule.forcedClosed) {
    return { open: false, reason: "forced_closed" };
  }
  if (schedule.scheduleClosedByWeekly) {
    return { open: false, reason: "schedule_closed" };
  }
  const weekly = (schedule.weeklyJson ?? {}) as WeeklyJson;
  const { dayKey, minutes } = tehranClock(now);
  const windows = weekly[dayKey] ?? [];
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

export async function isShopSalesOpen(now = new Date()) {
  const db = getDb();
  if (!db) {
    return { open: false, reason: "database not configured" };
  }
  const rows = await db.select().from(shopSchedules).limit(1);
  return evaluateSchedule(rows[0], now);
}

export async function assertShopAcceptsOrders() {
  const gate = await isShopSalesOpen();
  if (!gate.open) {
    throw new OrderEngineError("shop_closed", gate.reason ?? "shop closed", 403);
  }
}

export async function assertShopAcceptsOrdersInTx(tx: PortraitDbTx, now = new Date()) {
  const rows = await tx.select().from(shopSchedules).limit(1);
  const gate = await evaluateSchedule(rows[0], now);
  if (!gate.open) {
    throw new OrderEngineError("shop_closed", gate.reason ?? "shop closed", 403);
  }
}

export async function setScheduleClosedByWeekly(closed: boolean) {
  const db = getDb();
  if (!db) return;
  const rows = await db.select().from(shopSchedules).limit(1);
  if (rows[0]) {
    await db
      .update(shopSchedules)
      .set({ scheduleClosedByWeekly: closed, updatedAt: new Date() })
      .where(eq(shopSchedules.id, rows[0].id));
  }
}

export async function setShopForcedClosed(forcedClosed: boolean) {
  const db = getDb();
  if (!db) return;
  const rows = await db.select().from(shopSchedules).limit(1);
  if (rows[0]) {
    await db
      .update(shopSchedules)
      .set({ forcedClosed, updatedAt: new Date() })
      .where(eq(shopSchedules.id, rows[0].id));
  }
}