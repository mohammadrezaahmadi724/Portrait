import { desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { getDb } from "../../../../db/client";
import { shopPlans, shopSubscriptions } from "../../../../db/schema";
import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { startRenewCheckout, startUpgradeCheckout } from "./actions";

export default async function CustomerSubscriptionsPage() {
  const user = await guardCustomerPortal("customer_portal");
  const db = getDb();
  const rows =
    db &&
    (await db
      .select()
      .from(shopSubscriptions)
      .where(eq(shopSubscriptions.userId, user.id))
      .orderBy(desc(shopSubscriptions.endsAt))
      .limit(50));

  const cards = [];
  if (rows && db) {
    for (const s of rows) {
      const plans = await db
        .select()
        .from(shopPlans)
        .where(eq(shopPlans.productId, s.productId));
      const renewNonce = randomUUID();
      cards.push(
        <div key={s.id} className="panel-card">
          <p>
            {s.status} — پایان: {s.endsAt.toISOString().slice(0, 10)}
          </p>
          <form action={startRenewCheckout}>
            <input type="hidden" name="subscriptionId" value={s.id} />
            <input type="hidden" name="checkoutNonce" value={renewNonce} />
            <select name="paymentMethod" defaultValue="zarinpal">
              <option value="zarinpal">زرین‌پال</option>
              <option value="wallet">کیف پول</option>
            </select>
            <button type="submit">تمدید</button>
          </form>
          {plans.length > 1 && (
            <form action={startUpgradeCheckout} style={{ marginTop: "0.5rem" }}>
              <input type="hidden" name="subscriptionId" value={s.id} />
              <input type="hidden" name="checkoutNonce" value={randomUUID()} />
              <select name="targetPlanId" required>
                {plans
                  .filter((p) => p.id !== s.planId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      ارتقا به {p.name}
                    </option>
                  ))}
              </select>
              <select name="paymentMethod" defaultValue="zarinpal">
                <option value="zarinpal">زرین‌پال</option>
                <option value="wallet">کیف پول</option>
              </select>
              <button type="submit">ارتقا (قیمت کامل پلن مقصد)</button>
            </form>
          )}
        </div>
      );
    }
  }

  return (
    <>
      <h2 style={{ marginTop: 0 }}>اشتراک‌ها</h2>
      {!rows?.length && <p className="panel-muted">اشتراک فعالی نیست.</p>}
      {cards}
    </>
  );
}