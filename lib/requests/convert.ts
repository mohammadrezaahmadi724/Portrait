import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { serviceRequests } from "../../db/schema";
import { createOrderIdempotent } from "../store/order-engine";

export async function convertServiceRequestToOrder(input: {
  requestId: string;
  productId: string;
  unitPrice: bigint;
  currency: string;
}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const rows = await db
    .select()
    .from(serviceRequests)
    .where(eq(serviceRequests.id, input.requestId))
    .limit(1);
  const req = rows[0];
  if (!req) throw new Error("not found");
  const order = await createOrderIdempotent({
    source: "website",
    userId: req.userId ?? undefined,
    currency: input.currency,
    lines: [{ productId: input.productId, unitPrice: input.unitPrice }],
    idempotencyKey: `request-${input.requestId}`,
  });
  await db
    .update(serviceRequests)
    .set({
      convertedOrderId: order.order.id,
      status: "converted",
      updatedAt: new Date(),
    })
    .where(eq(serviceRequests.id, input.requestId));
  return order;
}