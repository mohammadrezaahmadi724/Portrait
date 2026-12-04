"use client";

import { useState } from "react";

export function TemplateTokenReveal({
  tokenId,
  domain,
}: {
  tokenId: string;
  domain: string;
}) {
  const [plain, setPlain] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        className="panel-btn"
        type="button"
        disabled={busy || plain != null}
        onClick={async () => {
          setBusy(true);
          try {
            const res = await fetch("/panel/api/account/template-token-once", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: tokenId, domain }),
              cache: "no-store",
            });
            const data = (await res.json()) as { token?: string | null; error?: string };
            if (!res.ok) {
              alert(data.error ?? "خطا");
              return;
            }
            setPlain(data.token ?? null);
          } finally {
            setBusy(false);
          }
        }}
      >
        نمایش یک‌باره
      </button>
      {plain && (
        <code style={{ display: "block", marginTop: "0.5rem", wordBreak: "break-all" }}>
          {plain}
        </code>
      )}
    </div>
  );
}