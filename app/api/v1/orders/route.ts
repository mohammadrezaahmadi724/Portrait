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
import { assertShopAcceptsOrders } from "../../../../lib/store/shop-sales";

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
  try {
    await assertShopAcceptsOrders();
  } catch (e) {
    const code = (e as Error & { code?: string }).code;
    return NextResponse.json(
      { error: code ?? "shop_closed" },
      { status: 403 }
    );
  }
  const body = await request.json();
  const productId = String(body.productId ?? "");
  const externalId = String(body.externalId ?? "");
  const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey) : undefined;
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
  const product = products[0];
  if (!product) {
    return NextResponse.json({ error: "product not found" }, { status: 404 });
  }
  const result = await createOrderIdempotent({
    source: "partner_api",
    currency: product.currency,
    lines: [
      {
        productId: product.id,
        unitPrice: product.currency === "USD" && product.priceIrrComputed
          ? product.priceIrrComputed
          : product.priceAmount,
        quantity: 1,
      },
    ],
    partnerId: auth.partner.id,
    partnerExternalId: externalId,
    idempotencyKey,
  });
  return NextResponse.json({
    orderId: result.order.id,
    created: result.created,
    status: result.order.status,
  });
}