import Link from "next/link";

export default function NotFound() {
  return (
    <div className="ai-agency" dir="rtl" lang="fa">
      <main className="container" style={{ padding: "6rem 1rem", textAlign: "center" }}>
        <h1>صفحه پیدا نشد</h1>
        <p className="mb-30">آدرس را بررسی کنید یا به صفحهٔ اصلی برگردید.</p>
        <Link className="thm-btn form-btn" href="/index.html">
          بازگشت به خانه
        </Link>
      </main>
    </div>
  );
}