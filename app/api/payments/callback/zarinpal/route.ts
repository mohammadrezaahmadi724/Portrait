import { NextResponse } from "next/server";
import { handleZarinpalCallback } from "../../../../../lib/payments/service";
import { paymentCallbackHtml } from "../../../../../lib/payments/callback-html";
import { getSiteUrl } from "../../../../../lib/site-url";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authority = searchParams.get("Authority") ?? searchParams.get("authority");
  const status = searchParams.get("Status") ?? searchParams.get("status") ?? undefined;
  if (!authority) {
    return new NextResponse(
      paymentCallbackHtml({
        title: "خطا در بازگشت از درگاه",
        message: "شناسه پرداخت (Authority) دریافت نشد.",
      }),
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
  const result = await handleZarinpalCallback({ authority, statusParam: status });
  if (result.ok === false) {
    const fail = result;
    const msg =
      fail.error === "verify_pending"
        ? "تأیید پرداخت موقتاً انجام نشد. چند دقیقه بعد وضعیت سفارش را در پنل بررسی کنید."
        : fail.error === "cancelled"
          ? "پرداخت توسط شما لغو شد."
          : "پرداخت تأیید نشد. در صورت کسر وجه، با پشتیبانی تماس بگیرید.";
    return new NextResponse(
      paymentCallbackHtml({ title: "پرداخت ناموفق", message: msg }),
      { status: fail.status, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
  const target = new URL(
    `/portrait-shop/payment-result?orderId=${encodeURIComponent(result.orderId)}`,
    getSiteUrl()
  );
  return NextResponse.redirect(target);
}