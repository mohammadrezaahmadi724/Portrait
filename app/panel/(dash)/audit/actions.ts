"use server";

import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopAdminAudit } from "../../../../db/schema";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { toCsvUtf8Bom } from "../../../../lib/export/csv-utf8-bom";

export async function exportAuditCsvAction(formData: FormData): Promise<string> {
  await requirePanelAction("audit_export");
  const entity = String(formData.get("entity") ?? "").trim();
  const db = getDb();
  if (!db) throw new Error("no db");
  const rows = await db
    .select()
    .from(shopAdminAudit)
    .where(entity ? eq(shopAdminAudit.entity, entity) : undefined)
    .orderBy(desc(shopAdminAudit.createdAt))
    .limit(5000);
  return toCsvUtf8Bom(
    ["created_at", "entity", "entity_id", "action", "actor_user_id"],
    rows.map((r) => [
      r.createdAt.toISOString(),
      r.entity,
      r.entityId,
      r.action,
      r.actorUserId,
    ])
  );
}