/** RFC 4180 CSV with UTF-8 BOM for Excel */
export function toCsvUtf8Bom(headers: string[], rows: string[][]): string {
  const esc = (v: string) => {
    if (/[",\n\r]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
    return v;
  };
  const lines = [
    headers.map(esc).join(","),
    ...rows.map((r) => r.map((c) => esc(c ?? "")).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}