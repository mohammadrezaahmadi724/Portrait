import { getDb, type PortraitDbTx } from "../../db/client";
import { shopAdminAudit } from "../../db/schema";

export function auditJsonSafe(value: unknown): unknown {
  return JSON.parse(
    JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))
  );
}

export async function writeShopAdminAudit(
  input: {
    actorUserId: string;
    entity: string;
    entityId: string;
    action: string;
    before?: unknown;
    after?: unknown;
  },
  tx?: PortraitDbTx
) {
  const db = tx ?? getDb();
  if (!db) return;
  await db.insert(shopAdminAudit).values({
    actorUserId: input.actorUserId,
    entity: input.entity,
    entityId: input.entityId,
    action: input.action,
    beforeJson: input.before != null ? auditJsonSafe(input.before) : null,
    afterJson: input.after != null ? auditJsonSafe(input.after) : null,
  });
}