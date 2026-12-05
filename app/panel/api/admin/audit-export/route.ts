import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../../db/client";
import { shopAdminAudit } from "../../../../../db/schema";
import { requirePanelAction } from "../../../../../lib/panel/require-panel-action";
import { toCsvUtf8Bom } from "../../../../../lib/export/csv-utf8-bom";

export async function GET(request: Request) {
  await requirePanelAction("audit_export");
  const url = new URL(request.url);
  const entity = url.searchParams.get("entity")?.trim() ?? "";
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 503 });
  const rows = entity
    ? await db
        .select()
        .from(shopAdminAudit)
        .where(eq(shopAdminAudit.entity, entity))
        .orderBy(desc(shopAdminAudit.createdAt))
        .limit(5000)
    : await db.select().from(shopAdminAudit).orderBy(desc(shopAdminAudit.createdAt)).limit(5000);
  const csv = toCsvUtf8Bom(
    ["created_at", "entity", "entity_id", "action", "actor_user_id"],
    rows.map((r) => [
      r.createdAt.toISOString(),
      r.entity,
      r.entityId,
      r.action,
      r.actorUserId,
    ])
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="shop-admin-audit.csv"',
    },
  });
}