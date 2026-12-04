import { createHash, randomBytes } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { userApiTokenRequests } from "../../db/schema";

export function hashUserApiToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function approveUserApiTokenRequest(input: {
  requestId: string;
  adminUserId: string;
  capabilities: Record<string, unknown>;
}): Promise<{ plainToken?: string; error?: string }> {
  const db = getDb();
  if (!db) return { error: "no db" };
  const plain = randomBytes(32).toString("hex");
  const hash = hashUserApiToken(plain);
  const [row] = await db
    .update(userApiTokenRequests)
    .set({
      status: "approved",
      tokenHash: hash,
      capabilitiesJson: input.capabilities,
      approvedByUserId: input.adminUserId,
    })
    .where(
      and(
        eq(userApiTokenRequests.id, input.requestId),
        eq(userApiTokenRequests.status, "pending")
      )
    )
    .returning();
  if (!row) return { error: "not found" };
  return { plainToken: plain };
}