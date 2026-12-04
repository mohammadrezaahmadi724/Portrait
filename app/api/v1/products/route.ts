import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopProducts } from "../../../../db/schema";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import {
  authenticatePartner,
  checkPartnerRateLimit,
} from "../../../../lib/partner/auth";

export async function GET(request: Request) {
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
  const db = getDb();
  if (!db) {
    return NextResponse.json({ products: [] });
  }
  const rows = await db
    .select({
      id: shopProducts.id,
      slug: shopProducts.slug,
      title: shopProducts.title,
      productType: shopProducts.productType,
      currency: shopProducts.currency,
      priceAmount: shopProducts.priceAmount,
      marketplaceBasalamId: shopProducts.marketplaceBasalamId,
      marketplaceTorobId: shopProducts.marketplaceTorobId,
      marketplaceDigikalaId: shopProducts.marketplaceDigikalaId,
    })
    .from(shopProducts)
    .where(eq(shopProducts.enabled, true));
  return NextResponse.json({
    products: rows.map((p) => ({
      ...p,
      priceAmount: p.priceAmount.toString(),
    })),
  });
}