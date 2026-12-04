import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerProfilePage() {
  const user = await guardCustomerPortal("customer_portal");
  return (
    <>
      <h2 style={{ marginTop: 0 }}>پروفایل</h2>
      <p>{user.displayName ?? user.email}</p>
      <p className="panel-muted">{user.email}</p>
    </>
  );
}