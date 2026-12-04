"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>500</h1>
      <p>خطای غیرمنتظره.</p>
      <button type="button" onClick={reset}>
        تلاش مجدد
      </button>
    </main>
  );
}