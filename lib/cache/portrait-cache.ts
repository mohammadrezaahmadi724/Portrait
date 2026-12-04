import { eq, and, gt, or, isNull } from "drizzle-orm";
import { getDb } from "../../db/client";
import { cacheEntries } from "../../db/schema";

export type PortraitCache = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
};

/** Redis via REDIS_URL is optional later; until a client is wired, Postgres backs the same API. */
export function createPortraitCache(): PortraitCache {
  return {
    async get(key) {
      const db = getDb();
      if (!db) {
        return null;
      }
      const now = new Date();
      const rows = await db
        .select()
        .from(cacheEntries)
        .where(
          and(
            eq(cacheEntries.cacheKey, key),
            or(isNull(cacheEntries.expiresAt), gt(cacheEntries.expiresAt, now))
          )
        )
        .limit(1);
      return rows[0]?.value ?? null;
    },
    async set(key, value, ttlSeconds) {
      const db = getDb();
      if (!db) {
        return;
      }
      const expiresAt = ttlSeconds
        ? new Date(Date.now() + ttlSeconds * 1000)
        : null;
      await db
        .insert(cacheEntries)
        .values({
          cacheKey: key,
          value,
          expiresAt,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: cacheEntries.cacheKey,
          set: { value, expiresAt, updatedAt: new Date() },
        });
    },
    async delete(key) {
      const db = getDb();
      if (!db) {
        return;
      }
      await db.delete(cacheEntries).where(eq(cacheEntries.cacheKey, key));
    },
  };
}