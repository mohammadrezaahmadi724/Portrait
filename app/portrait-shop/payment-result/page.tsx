import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; method?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <h1 style={{ marginTop: 0 }}>نتیجه پرداخت</h1>
      <p className="shop-muted">
        سفارش: {sp.orderId ?? "—"} — روش: {sp.method ?? "—"}
      </p>
    </>
  );
}