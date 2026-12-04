import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../../db/client";
import { shopOrderItems, shopOrders, templateActivationTokens } from "../../../../../db/schema";
import { getPanelUser } from "../../../../../lib/panel/auth-context";
import { decryptTemplateActivationCiphertext } from "../../../../../lib/tokens/template-token-crypto";

export async function GET(request: Request) {
  const user = await getPanelUser();
  if (!user || user.role !== "customer") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const tokenId = new URL(request.url).searchParams.get("id");
  if (!tokenId) {
    return NextResponse.json({ error: "missing id" }, { status: 400 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "no db" }, { status: 503 });
  }
  const rows = await db
    .select({ tok: templateActivationTokens, order: shopOrders })
    .from(templateActivationTokens)
    .innerJoin(shopOrderItems, eq(shopOrderItems.id, templateActivationTokens.orderItemId))
    .innerJoin(shopOrders, eq(shopOrders.id, shopOrderItems.orderId))
    .where(
      and(
        eq(templateActivationTokens.id, tokenId),
        eq(shopOrders.userId, user.id),
        isNotNull(templateActivationTokens.tokenCiphertext),
        isNull(templateActivationTokens.plainShownAt)
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row?.tok.tokenCiphertext) {
    return NextResponse.json({ token: null });
  }
  let plain: string;
  try {
    plain = decryptTemplateActivationCiphertext(row.tok.tokenCiphertext);
  } catch {
    return NextResponse.json({ error: "decrypt failed" }, { status: 503 });
  }
  await db
    .update(templateActivationTokens)
    .set({ plainShownAt: new Date(), tokenCiphertext: null })
    .where(eq(templateActivationTokens.id, tokenId));
  return NextResponse.json({ token: plain });
}