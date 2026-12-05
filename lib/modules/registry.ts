import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { portraitModules } from "../../db/schema";
import { PORTRAIT_MODULE_DEFINITIONS } from "./definitions";

export async function ensureModuleRows(): Promise<void> {
  const db = getDb();
  if (!db) {
    return;
  }
  for (const def of PORTRAIT_MODULE_DEFINITIONS) {
    await db
      .insert(portraitModules)
      .values({
        key: def.key,
        label: def.label,
        description: def.description,
        enabled: def.defaultEnabled,
      })
      .onConflictDoNothing();
  }
}

export async function isModuleEnabled(key: string): Promise<boolean> {
  try {
    const db = getDb();
    if (!db) {
      return false;
    }
    const rows = await db
      .select()
      .from(portraitModules)
      .where(eq(portraitModules.key, key))
      .limit(1);
    return rows[0]?.enabled === true;
  } catch {
    return false;
  }
}

export async function listModules() {
  const db = getDb();
  if (!db) {
    return PORTRAIT_MODULE_DEFINITIONS.map((d) => ({
      ...d,
      enabled: d.defaultEnabled,
      fromDb: false,
    }));
  }
  await ensureModuleRows();
  const rows = await db.select().from(portraitModules);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return PORTRAIT_MODULE_DEFINITIONS.map((d) => {
    const row = byKey.get(d.key);
    return {
      ...d,
      enabled: row?.enabled ?? d.defaultEnabled,
      fromDb: !!row,
    };
  });
}