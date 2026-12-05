"use client";

import { useEffect, useState } from "react";

export function SiteAuthButton() {
  const [href, setHref] = useState("/login");
  const [label, setLabel] = useState("ورود");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/auth/session", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.loggedIn) return;
        setHref("/panel/account");
        setLabel("پنل کاربری");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <a className="thm-btn" href={href}>
      {label}
    </a>
  );
}