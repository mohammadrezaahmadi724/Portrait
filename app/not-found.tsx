import Link from "next/link";
import { SiteLayout } from "../lib/site-chrome/site-layout";

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="container" style={{ padding: "6rem 1rem", textAlign: "center" }}>
        <h1>صفحه پیدا نشد</h1>
        <p className="mb-30">آدرس را بررسی کنید یا به صفحهٔ اصلی برگردید.</p>
        <Link className="thm-btn form-btn" href="/">
          بازگشت به خانه
        </Link>
      </div>
    </SiteLayout>
  );
}