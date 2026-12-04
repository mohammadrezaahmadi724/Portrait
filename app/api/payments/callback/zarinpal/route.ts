import { NextResponse } from "next/server";
import { handleZarinpalCallback } from "../../../../../lib/payments/service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authority = searchParams.get("Authority") ?? searchParams.get("authority");
  const status = searchParams.get("Status") ?? searchParams.get("status") ?? undefined;
  if (!authority) {
    return NextResponse.json({ error: "missing authority" }, { status: 400 });
  }
  const result = await handleZarinpalCallback({ authority, statusParam: status });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status ?? 400 });
  }
  return NextResponse.redirect(
    new URL(`/panel/account/orders?paid=${result.orderId}`, request.url)
  );
}