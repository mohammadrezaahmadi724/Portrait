import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let sql: ReturnType<typeof postgres> | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

export function getDb() {
  const url = getDatabaseUrl();
  if (!url) {
    return null;
  }
  if (!sql) {
    sql = postgres(url, { max: 5 });
    db = drizzle(sql, { schema });
  }
  return db;
}

export type PortraitDb = NonNullable<ReturnType<typeof getDb>>;
export type PortraitDbTx = Parameters<Parameters<PortraitDb["transaction"]>[0]>[0];