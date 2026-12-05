/** RFC 4180 CSV with UTF-8 BOM for Excel */
export function neutralizeCsvInjectionCell(v: string): string {
  if (!v) return v;
  const c = v[0];
  if (c === "=" || c === "+" || c === "-" || c === "@" || c === "\t") {
    return `'${v}`;
  }
  return v;
}

export function toCsvUtf8Bom(headers: string[], rows: string[][]): string {
  const esc = (v: string) => {
    const safe = neutralizeCsvInjectionCell(v ?? "");
    if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`;
    return safe;
  };
  const lines = [
    headers.map(esc).join(","),
    ...rows.map((r) => r.map((c) => esc(c ?? "")).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}