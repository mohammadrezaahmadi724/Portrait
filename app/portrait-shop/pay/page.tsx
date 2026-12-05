import { notFound, redirect } from "next/navigation";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../lib/modules/registry";
import { startZarinpalPay } from "./actions";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function PayOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  if (!(await isModuleEnabled("store"))) notFound();
  const { orderId } = await searchParams;
  if (!orderId || !UUID_RE.test(orderId)) notFound();
  const user = await getPanelUser();
  if (!user) {
    redirect(`/panel/login?next=/portrait-shop/pay?orderId=${encodeURIComponent(orderId)}`);
  }
  return (
    <>
      <h1 style={{ marginTop: 0 }}>پرداخت سفارش</h1>
      <p className="shop-muted">برای شروع پرداخت زرین‌پال دکمه زیر را بزنید.</p>
      <form action={startZarinpalPay}>
        <input type="hidden" name="orderId" value={orderId} />
        <button className="panel-btn" type="submit">
          پرداخت با زرین‌پال
        </button>
      </form>
    </>
  );
}