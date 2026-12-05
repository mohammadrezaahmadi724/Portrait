"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import { shopFulfillments } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { writeShopAdminAudit } from "../../../../lib/store/admin-audit";

export async function claimFulfillmentJob(formData: FormData) {
  if (!(await isModuleEnabled("manual_fulfillment_ops"))) {
    throw new Error("module disabled");
  }
  const operator = await requirePanelAction("manual_fulfillment");
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(shopFulfillments)
      .set({
        staffUserId: operator.id,
        status: "in_progress",
      })
      .where(
        and(
          eq(shopFulfillments.id, id),
          eq(shopFulfillments.status, "pending"),
          isNull(shopFulfillments.staffUserId)
        )
      )
      .returning();
    if (row) {
      await writeShopAdminAudit(
        {
          actorUserId: operator.id,
          entity: "shop_fulfillments",
          entityId: id,
          action: "claim",
          after: row,
        },
        tx
      );
    }
    return row;
  });
  if (!result) throw new Error("already claimed");
  revalidatePath("/panel/fulfillment");
}