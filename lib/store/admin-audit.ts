import { getDb } from "../../db/client";
import { shopAdminAudit } from "../../db/schema";

export async function writeShopAdminAudit(input: {
  actorUserId: string;
  entity: string;
  entityId: string;
  action: string;
  before?: unknown;
  after?: unknown;
}) {
  const db = getDb();
  if (!db) return;
  await db.insert(shopAdminAudit).values({
    actorUserId: input.actorUserId,
    entity: input.entity,
    entityId: input.entityId,
    action: input.action,
    beforeJson: input.before ?? null,
    afterJson: input.after ?? null,
  });
}