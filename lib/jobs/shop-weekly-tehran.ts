import { enqueueJob } from "../queue/internal-queue";
import { getDb } from "../../db/client";
import { shopSchedules } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

type WeeklySlot = { day: number; open: string; close: string };

function tehranParts(now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tehran",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { day: map[weekday] ?? 0, hm: `${hour}:${minute}` };
}

export function isOpenByWeeklyJson(weeklyJson: unknown, now = new Date()): boolean {
  const w = weeklyJson as { slots?: WeeklySlot[] };
  if (!w?.slots?.length) return false;
  const { day, hm } = tehranParts(now);
  return w.slots.some((s) => s.day === day && hm >= s.open && hm < s.close);
}

export async function enqueueShopWeeklyTehranOpenCheck(
  openJobType: string,
  dedupeKey: string
) {
  if (!(await isModuleEnabled("price_check_policy"))) return;
  const db = getDb();
  if (!db) return;
  const rows = await db.select().from(shopSchedules).limit(1);
  const sched = rows[0];
  if (!sched) return;
  const openNow = isOpenByWeeklyJson(sched.weeklyJson);
  const weekly = sched.weeklyJson as { slots?: unknown[] };
  if (!weekly?.slots?.length) return;
  if (!openNow) {
    const { setScheduleClosedByWeekly } = await import("../store/shop-sales");
    await setScheduleClosedByWeekly(true);
    return;
  }
  if (!sched.scheduleClosedByWeekly) return;
  await enqueueJob(openJobType, { source: "weekly_tehran" }, new Date(), dedupeKey);
}