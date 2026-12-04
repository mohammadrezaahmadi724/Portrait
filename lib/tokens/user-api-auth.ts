import { createHash } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { userApiTokenRequests } from "../../db/schema";
import { isModuleEnabled } from "../modules/registry";

export function hashUserApiToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function authenticateUserApiToken(
  bearer: string | null
): Promise<
  | { userId: string; capabilities: Record<string, unknown> }
  | { error: string; status: number }
> {
  if (!(await isModuleEnabled("partner_api"))) {
    return { error: "module disabled", status: 403 };
  }
  if (!bearer?.startsWith("Bearer ")) {
    return { error: "unauthorized", status: 401 };
  }
  const token = bearer.slice(7).trim();
  const hash = hashUserApiToken(token);
  const db = getDb();
  if (!db) {
    return { error: "no db", status: 503 as const };
  }
  const rows = await db
    .select()
    .from(userApiTokenRequests)
    .where(
      and(
        eq(userApiTokenRequests.tokenHash, hash),
        eq(userApiTokenRequests.status, "approved")
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row) {
    return { error: "unauthorized", status: 401 as const };
  }
  const caps = (row.capabilitiesJson ?? {}) as Record<string, unknown>;
  return { userId: row.userId, capabilities: caps };
}