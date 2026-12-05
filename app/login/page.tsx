import type { Metadata } from "next";
import { headers } from "next/headers";
import { sanitizeLoginNextPath } from "../../lib/auth/validate-login-next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { loginPublicAction } from "./actions";

export const metadata: Metadata = {
  title: "ورود | Portrait",
};

export default async function PublicLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const h = await headers();
  const origin = h.get("x-forwarded-host")
    ? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host")}`
    : "http://localhost:3000";
  const safeNext = sanitizeLoginNextPath(next, origin);
  const errMsg =
    error === "credentials"
      ? "ایمیل یا رمز عبور نادرست است."
      : error === "rate"
        ? "تعداد تلاش زیاد است؛ کمی بعد دوباره امتحان کنید."
        : error === "module"
          ? "ورود موقت غیرفعال است."
          : null;

  return (
    <SitePublicShell headerPageId="index">
      <section className="container mxw-1650" style={{ padding: "4rem 1rem" }}>
        <h1>ورود</h1>
        <p>برای دسترسی به پنل و فروشگاه وارد شوید.</p>
        {errMsg && <p className="panel-warn">{errMsg}</p>}
        <form action={loginPublicAction} className="panel-card" style={{ maxWidth: 420 }}>
          <input type="hidden" name="next" value={safeNext} />
          <label className="panel-muted">ایمیل</label>
          <input className="panel-input" name="email" type="email" required autoComplete="email" />
          <label className="panel-muted" style={{ marginTop: "1rem" }}>
            رمز عبور
          </label>
          <input
            className="panel-input"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
          <button className="panel-btn" type="submit" style={{ marginTop: "1.25rem" }}>
            ورود
          </button>
        </form>
      </section>
    </SitePublicShell>
  );
}