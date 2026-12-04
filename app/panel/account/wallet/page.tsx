import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { shopWalletLedger, shopWallets } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { randomUUID } from "crypto";
import { startWalletTopup } from "./actions";
import { walletTopupLimits } from "../../../../lib/wallet/topup-order";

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

  const topup = walletTopupLimits();
  const topupNonce = randomUUID();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>کیف پول</h2>
      <p>
        موجودی:{" "}
        {wallet ? `${wallet.balanceRial.toString()} ریال` : "۰ ریال (حساب باز نشده)"}
      </p>
      {topup.enabled ? (
        <form action={startWalletTopup} className="panel-card">
          <label>
            شارژ (ریال)
            <br />
            <input
              name="amountRial"
              type="number"
              min={topup.min?.toString()}
              max={topup.max?.toString()}
              required
            />
          </label>
          <input type="hidden" name="paymentMethod" value="zarinpal" />
          <input type="hidden" name="checkoutNonce" value={topupNonce} />
          <button className="panel-btn" type="submit">
            پرداخت با زرین‌پال
          </button>
        </form>
      ) : (
        <p className="panel-muted">
          شارژ کیف پول غیرفعال است. WALLET_TOPUP_MIN_RIAL و WALLET_TOPUP_MAX_RIAL را در env
          تنظیم کنید.
        </p>
      )}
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