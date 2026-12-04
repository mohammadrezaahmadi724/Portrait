import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopProducts } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import {
  authenticatePartner,
  checkPartnerRateLimit,
} from "../../../../lib/partner/auth";
import { createOrderIdempotent } from "../../../../lib/store/order-engine";
import { orderErrorResponse } from "../../../../lib/store/order-errors";
import { parseJsonBody } from "../../../../lib/http/parse-json";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("partner_api"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  const auth = await authenticatePartner(request.headers.get("authorization"));
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const allowed = await checkPartnerRateLimit(
    auth.partner.id,
    auth.partner.rateLimitPerMinute
  );
  if (!allowed) {
    return NextResponse.json({ error: "rate limit" }, { status: 429 });
  }

  const parsed = await parseJsonBody<{
    productId?: string;
    externalId?: string;
    idempotencyKey?: string;
    planId?: string;
  }>(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const productId = String(parsed.data.productId ?? "");
  const externalId = String(parsed.data.externalId ?? "");
  const idempotencyKey = parsed.data.idempotencyKey
    ? String(parsed.data.idempotencyKey)
    : undefined;
  const planId = parsed.data.planId ? String(parsed.data.planId) : undefined;
  if (!productId || !externalId) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "database not configured" }, { status: 503 });
  }
  const products = await db
    .select()
    .from(shopProducts)
    .where(eq(shopProducts.id, productId))
    .limit(1);
  if (!products[0]) {
    return NextResponse.json({ error: "product not found" }, { status: 404 });
  }

  try {
    const result = await createOrderIdempotent({
      source: "partner_api",
      lines: [{ productId, planId, quantity: 1 }],
      partnerId: auth.partner.id,
      partnerExternalId: externalId,
      idempotencyKey,
    });
    return NextResponse.json({
      orderId: result.order.id,
      created: result.created,
      status: result.order.status,
    });
  } catch (e) {
    const { status, body } = orderErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}