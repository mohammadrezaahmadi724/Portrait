import { NextResponse } from "next/server";
import { createOrderIdempotent } from "../../../../../lib/store/order-engine";
import { isModuleEnabled } from "../../../../../lib/modules/registry";
import { assertShopAcceptsOrders } from "../../../../../lib/store/shop-sales";

export async function POST(request: Request) {
  if (!(await isModuleEnabled("messenger_bots"))) {
    return NextResponse.json({ error: "module disabled" }, { status: 403 });
  }
  try {
    await assertShopAcceptsOrders();
  } catch {
    return NextResponse.json({ error: "shop_closed" }, { status: 403 });
  }
  const body = await request.json();
  const productId = String(body.productId ?? "");
  const userId = body.userId ? String(body.userId) : undefined;
  const unitPrice = BigInt(String(body.unitPrice ?? "0"));
  if (!productId) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const result = await createOrderIdempotent({
    source: "telegram_bot",
    userId,
    currency: "IRR",
    lines: [{ productId, unitPrice, quantity: 1 }],
    idempotencyKey: body.idempotencyKey ? String(body.idempotencyKey) : undefined,
  });
  return NextResponse.json({ orderId: result.order.id, created: result.created });
}