"use client";

import { useState } from "react";

type UserRow = {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
};

export default function UserSearchClient() {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);

  async function search() {
    if (q.trim().length < 2) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/panel/api/users/search?q=${encodeURIComponent(q.trim())}`
      );
      const data = (await res.json()) as { users?: UserRow[] };
      setRows(data.users ?? []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel-card">
      <h3>جستجوی Ajax کاربران</h3>
      <input
        className="panel-input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="حداقل ۲ کاراکتر"
      />
      <button className="panel-btn" type="button" onClick={search} disabled={loading}>
        جستجو
      </button>
      <ul className="panel-muted">
        {rows.map((u) => (
          <li key={u.id}>
            {u.email} ({u.role}) {u.displayName}
          </li>
        ))}
      </ul>
    </div>
  );
}