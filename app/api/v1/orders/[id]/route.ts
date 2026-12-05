import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../../db/client";
import { shopOrders } from "../../../../../db/schema";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import { resolvePartnerFromRequest } from "../../../../../lib/partner/resolve-request";

export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isModuleEnabled("partner_api"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const partner = await resolvePartnerFromRequest(request);
  if (!partner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const uuidRe =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRe.test(id)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 503 });
  const rows = await db
    .select()
    .from(shopOrders)
    .where(and(eq(shopOrders.id, id), eq(shopOrders.partnerId, partner.id)))
    .limit(1);
  const order = rows[0];
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({
    id: order.id,
    status: order.status,
    totalAmount: order.totalAmount.toString(),
    currency: order.currency,
  });
}