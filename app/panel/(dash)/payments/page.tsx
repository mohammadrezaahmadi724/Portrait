import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopPayments } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { adminReverseZarinpalPayment } from "./actions";

export default async function PaymentsAdminPage() {
  await guardPanelPage("payments");
  const enabled = await isModuleEnabled("zarinpal_reverse");
  const db = getDb();
  const rows =
    enabled && db
      ? await db
          .select()
          .from(shopPayments)
          .where(eq(shopPayments.status, "verified"))
          .orderBy(desc(shopPayments.verifiedAt))
          .limit(20)
      : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پرداخت — reverse</h2>
      {!enabled && <p className="panel-muted">ماژول zarinpal_reverse خاموش است.</p>}
      {!rows.length && enabled && <p className="panel-muted">داده‌ای نیست.</p>}
      {rows.map((p) => (
        <form key={p.id} className="panel-card" action={adminReverseZarinpalPayment}>
          <p>
            <strong>{p.id}</strong> — {p.amount.toString()} ریال
          </p>
          <input type="hidden" name="paymentId" value={p.id} />
          <input
            className="panel-input"
            name="confirmPaymentId"
            placeholder="تکرار UUID پرداخت برای تأیید"
            required
          />
          <button className="panel-btn" type="submit">
            reverse زرین‌پال
          </button>
        </form>
      ))}
    </>
  );
}