import { sql } from "drizzle-orm";
import type { PortraitDb } from "../../db/client";
import { listModules } from "../modules/registry";
import { collectEnvValidationIssues } from "../env/validate-env";

const DB_PING_MS = 2000;

export async function pingDatabase(db: PortraitDb): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("db ping timeout")), DB_PING_MS);
    });
    await Promise.race([db.execute(sql`SELECT 1`), timeout]);
    return true;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export type ReadinessPublic = {
  ok: boolean;
  database: { ping: boolean };
};

export type ReadinessDetailed = ReadinessPublic & {
  modules: { key: string; enabled: boolean }[];
  env: {
    missingRequired: string[];
    missingOptional: string[];
  };
};

export async function evaluateReadiness(
  db: PortraitDb | null
): Promise<{ healthy: boolean; public: ReadinessPublic; detailed: ReadinessDetailed }> {
  let dbOk = false;
  try {
    dbOk = db ? await pingDatabase(db) : false;
  } catch {
    dbOk = false;
  }
  let modules: Awaited<ReturnType<typeof listModules>> = [];
  let envIssues: Awaited<ReturnType<typeof collectEnvValidationIssues>> = {
    missingRequired: [],
    missingOptional: [],
  };
  try {
    modules = await listModules();
    envIssues = await collectEnvValidationIssues();
  } catch {
    modules = [];
    envIssues = { missingRequired: ["db"], missingOptional: [] };
  }
  const healthy = dbOk && envIssues.missingRequired.length === 0;
  const base: ReadinessPublic = {
    ok: healthy,
    database: { ping: dbOk },
  };
  return {
    healthy,
    public: base,
    detailed: {
      ...base,
      modules: modules.map((m) => ({ key: m.key, enabled: m.enabled })),
      env: {
        missingRequired: envIssues.missingRequired,
        missingOptional: envIssues.missingOptional,
      },
    },
  };
}

export { cronBearerAuthorized } from "./cron-auth";