export type TocEntry = { id: string; level: 2 | 3; text: string };

function slugifyHeading(text: string): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return base || "section";
}

/** فهرست از h2/h3 در HTML — bodyHtml ذخیره‌شده را تغییر نمی‌دهد */
export function tocFromArticleHtml(bodyHtml: string): TocEntry[] {
  const re = /<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi;
  const seen = new Map<string, number>();
  const out: TocEntry[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(bodyHtml)) !== null) {
    const level = Number(m[1]) as 2 | 3;
    const raw = m[2].replace(/<[^>]+>/g, "").trim();
    if (!raw) continue;
    const slug = slugifyHeading(raw);
    const n = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, n);
    const id = n === 1 ? slug : `${slug}-${n}`;
    out.push({ id, level, text: raw });
  }
  return out;
}