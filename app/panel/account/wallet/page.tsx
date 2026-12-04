import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopWalletLedger, shopWallets } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { startWalletTopup } from "./actions";

export default async function CustomerWalletPage() {
  const user = await guardCustomerPortal("wallet");
  const db = getDb();
  const wallet = db
    ? (
        await db
          .select()
          .from(shopWallets)
          .where(eq(shopWallets.userId, user.id))
          .limit(1)
      )[0]
    : null;
  const ledger =
    db &&
    (await db
      .select()
      .from(shopWalletLedger)
      .where(eq(shopWalletLedger.userId, user.id))
      .orderBy(desc(shopWalletLedger.createdAt))
      .limit(30));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>کیف پول</h2>
      <p>
        موجودی:{" "}
        {wallet ? `${wallet.balanceRial.toString()} ریال` : "۰ ریال (حساب باز نشده)"}
      </p>
      <form action={startWalletTopup} className="panel-card">
        <label>
          شارژ (ریال)
          <br />
          <input name="amountRial" type="number" min="1000" required />
        </label>
        <input type="hidden" name="paymentMethod" value="zarinpal" />
        <button className="panel-btn" type="submit">
          پرداخت با زرین‌پال
        </button>
      </form>
      {!ledger?.length && <p className="panel-muted">تراکنشی ثبت نشده است.</p>}
      {ledger?.map((t) => (
        <div key={t.id} className="panel-card">
          <span>{t.kind}</span> — {t.amountRial.toString()} — مانده{" "}
          {t.balanceAfter.toString()}
        </div>
      ))}
    </>
  );
}