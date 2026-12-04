import Link from "next/link";

export default function CustomerHomePage() {
  return (
    <>
      <h2 style={{ marginTop: 0 }}>پنل مشتری</h2>
      <p className="panel-muted">میانبرها:</p>
      <ul>
        <li>
          <Link href="/panel/account/orders">سفارش‌ها</Link>
        </li>
        <li>
          <Link href="/panel/account/wallet">کیف پول</Link>
        </li>
        <li>
          <Link href="/panel/account/tickets">تیکت‌ها</Link>
        </li>
      </ul>
    </>
  );
}