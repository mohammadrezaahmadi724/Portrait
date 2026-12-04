import { guardCustomerPortal } from "../../../../lib/panel/customer-access";

export default async function CustomerDownloadsPage() {
  await guardCustomerPortal("store");
  return (
    <>
      <h2 style={{ marginTop: 0 }}>دانلودها</h2>
      <p className="panel-muted">
        پس از تحویل خودکار محصول دانلودی، لینک امضاشده اینجا نمایش داده می‌شود.
      </p>
    </>
  );
}