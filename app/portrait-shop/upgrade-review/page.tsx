import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getPanelUser } from "../../../lib/panel/auth-context";
import { isModuleEnabled } from "../../../lib/modules/registry";
import { getDb } from "../../../db/client";
import { shopOrders } from "../../../db/schema";
import { formatRialFa } from "../../../lib/format-rial-fa";
import { continueUpgradeCheckout } from "./actions";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function UpgradeReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  if (!(await isModuleEnabled("store"))) notFound();
  const { orderId } = await searchParams;
  if (!orderId || !UUID_RE.test(orderId)) notFound();
  const user = await getPanelUser();
  if (!user) {
    redirect(
      `/panel/login?next=${encodeURIComponent(`/portrait-shop/upgrade-review?orderId=${orderId}`)}`
    );
  }
  const db = getDb();
  if (!db) notFound();
  const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, orderId)).limit(1);
  if (!order || order.userId !== user.id || order.status !== "pending_payment") notFound();
  const snap = (order.metadata as { upgradeProration?: Record<string, string> })?.upgradeProration;
  if (!snap?.targetPrice || !snap.charge) notFound();

  const totalSec = Number(snap.totalSeconds ?? "0");
  const remSec = Number(snap.remainingSeconds ?? "0");
  const remDays =
    totalSec > 0 ? Math.max(0, Math.round((remSec / totalSec) * 30)) : 0;
  const totalDays = 30;

  return (
    <>
      <h1 style={{ marginTop: 0 }}>بررسی ارتقای اشتراک</h1>
      <ul className="shop-muted" style={{ lineHeight: 1.8 }}>
        <li>
          زمان باقی‌مانده: {remDays} روز از {totalDays} روز دوره
        </li>
        <li>قیمت پلن فعلی (دوره): {formatRialFa(BigInt(snap.paidAmount ?? "0"))}</li>
        <li>قیمت پلن مقصد (کامل): {formatRialFa(BigInt(snap.targetPrice))}</li>
        <li>
          مابه‌التفاوت قیمت (کامل):{" "}
          {formatRialFa(BigInt(snap.priceDiff ?? String(BigInt(snap.targetPrice) - BigInt(snap.paidAmount ?? "0"))))}
        </li>
        <li>مبلغ نهایی قابل پرداخت: {formatRialFa(BigInt(snap.charge))}</li>
      </ul>
      <form action={continueUpgradeCheckout}>
        <input type="hidden" name="orderId" value={orderId} />
        <button className="panel-btn" type="submit">
          ادامه به درگاه پرداخت
        </button>
      </form>
    </>
  );
}