import { guardCustomerPortal } from "../../../../lib/panel/customer-access";
import { redirectTelegramDeepLink } from "./actions";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export default async function CustomerProfilePage() {
  const user = await guardCustomerPortal("customer_portal");
  const botsOn = await isModuleEnabled("messenger_bots");

  return (
    <>
      <h2 style={{ marginTop: 0 }}>پروفایل</h2>
      <p>{user.displayName ?? user.email}</p>
      <p className="panel-muted">{user.email}</p>
      {botsOn && (
        <section className="panel-card">
          <h3>اتصال تلگرام</h3>
          <p className="panel-muted">لینک deep link یک‌بارمصرف — انقضا ۱۰ دقیقه.</p>
          <form action={redirectTelegramDeepLink}>
            <button type="submit">اتصال تلگرام</button>
          </form>
        </section>
      )}
    </>
  );
}