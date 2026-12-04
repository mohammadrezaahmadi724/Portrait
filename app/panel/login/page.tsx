import Link from "next/link";

export default function PanelLoginPage() {
  return (
    <main className="panel-main" style={{ maxWidth: 420, margin: "3rem auto" }}>
      <h2 style={{ marginTop: 0 }}>ورود موقت پنل</h2>
      <p className="panel-muted">
        این ورود موقت است و قفل Auth نهایی نیست. کتابخانهٔ Auth شخص ثالث
        نصب نشده. کاربر اولیه در گیت hardcode نشده.
      </p>
      <form
        className="panel-card"
        action="/panel/api/auth/login"
        method="post"
      >
        <label className="panel-muted">ایمیل</label>
        <input className="panel-input" name="email" type="email" required />
        <label className="panel-muted">گذرواژه</label>
        <input
          className="panel-input"
          name="password"
          type="password"
          required
        />
        <button className="panel-btn" type="submit">
          ورود
        </button>
      </form>
      <p className="panel-muted">
        <Link href="/">بازگشت به سایت عمومی</Link>
      </p>
    </main>
  );
}